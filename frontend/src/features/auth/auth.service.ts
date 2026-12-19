import type { Session } from '@supabase/supabase-js';
import { isPublicRole, isUserRole } from '../../types/auth';
import type { AuthResponse } from '../../types/auth';
import type { Credentials, RegistrationDetails } from './auth.types';
import { AuthMessage, safely } from './errors';
import { supabase } from './supabase';

function getClient() {
  if (!supabase) throw new AuthMessage('Sign-in is not available right now.');
  return supabase;
}

async function toAuthResponse(session: Session): Promise<AuthResponse> {
  const { data, error } = await getClient()
    .from('profiles')
    .select('name, role')
    .eq('id', session.user.id)
    .single();

  if (error) throw error;
  if (!isUserRole(data.role)) {
    throw new AuthMessage('Pick an account type, then tap Google or Apple again.');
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

export function signIn({ email, password, role }: Credentials): Promise<AuthResponse> {
  return safely(async () => {
    const client = getClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const response = await toAuthResponse(data.session);
    if (response.user.role !== role) {
      await client.auth.signOut();
      throw new AuthMessage(
        `This account is registered as a ${response.user.role.toLowerCase()}.`,
      );
    }
    return response;
  });
}

export function register({
  name,
  email,
  password,
  role,
}: RegistrationDetails): Promise<AuthResponse> {
  return safely(async () => {
    const { data, error } = await getClient().auth.signUp({
      email,
      password,
      options: { data: { name, role } },
    });
    if (error) throw error;
    if (!data.session) {
      throw new AuthMessage('Check your email to confirm your account, then sign in.');
    }
    return toAuthResponse(data.session);
  });
}

export function refreshSession(): Promise<AuthResponse | null> {
  return safely(async () => {
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;

    const role = new URLSearchParams(window.location.search).get('role')?.toUpperCase();
    // Only the three public roles can be chosen from a link. Staff access is never set here
    if (isPublicRole(role)) {
      const { error: roleError } = await supabase.rpc('set_my_role', { new_role: role });
      if (roleError) throw roleError;
    }

    return toAuthResponse(data.session);
  });
}

export function revokeSession(): Promise<void> {
  return safely(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  });
}