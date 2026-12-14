import type { Session } from '@supabase/supabase-js';
import { isUserRole } from '../../types/auth';
import type { AuthResponse } from '../../types/auth';
import type { Credentials, RegistrationDetails } from './auth.types';
import { supabase } from './supabase';

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not set up. Add your keys to the .env file.');
  }
  return supabase;
}

// Turns a Supabase session into the shape your app already understands
async function toAuthResponse(session: Session): Promise<AuthResponse> {
  const { data, error } = await getClient()
    .from('profiles')
    .select('name, role')
    .eq('id', session.user.id)
    .single();

  if (error) throw new Error(error.message);
  if (!isUserRole(data.role)) {
    throw new Error('Pick an account type, then tap Google or Apple again.');
  }

  return {
    accessToken: session.access_token,
    user: {
      id: session.user.id,
      name: data.name,
      email: session.user.email ?? '',
      role: data.role,
    },
  };
}

export async function signIn({
  email,
  password,
  role,
}: Credentials): Promise<AuthResponse> {
  const client = getClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);

  const response = await toAuthResponse(data.session);
  if (response.user.role !== role) {
    await client.auth.signOut();
    throw new Error(
      `This account is registered as a ${response.user.role.toLowerCase()}.`,
    );
  }
  return response;
}

export async function register({
  name,
  email,
  password,
  role,
}: RegistrationDetails): Promise<AuthResponse> {
  const { data, error } = await getClient().auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });
  if (error) throw new Error(error.message);
  if (!data.session) {
    throw new Error('Check your email to confirm your account, then sign in.');
  }
  return toAuthResponse(data.session);
}

export async function refreshSession(): Promise<AuthResponse | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  if (!data.session) return null;

  // After Google or Apple, save the role from the web address (first time only)
  const role = new URLSearchParams(window.location.search).get('role')?.toUpperCase();
  if (isUserRole(role)) {
    const { error: roleError } = await supabase.rpc('set_my_role', { new_role: role });
    if (roleError) throw new Error(roleError.message);
  }

  return toAuthResponse(data.session);
}

export async function revokeSession(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}