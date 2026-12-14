import { useState } from 'react';
import { friendlyError } from '../errors';
import { supabase } from '../supabase';
import type { UserRole } from '../../../types/auth';

export function SocialButtons({ role }: { role: UserRole }) {
  const [error, setError] = useState('');

  async function continueWith(provider: 'google' | 'apple') {
    setError('');
    if (!supabase) {
      setError('Social sign-in is not available right now.');
      return;
    }

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/login?role=${role}` },
    });
    if (authError) setError(friendlyError(authError));
  }

  return (
    <div className="auth-social">
      <button type="button" onClick={() => continueWith('google')}>
        Continue with Google
      </button>
      <button type="button" onClick={() => continueWith('apple')}>
        Continue with Apple
      </button>
      {error && <p role="alert">{error}</p>}
      <span className="auth-divider">or use email</span>
    </div>
  );
}