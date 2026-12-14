const messages: Record<string, string> = {
  invalid_credentials: 'Wrong email or password.',
  email_not_confirmed: 'Please confirm your email first. Check your inbox.',
  user_already_exists: 'We could not create this account. Try signing in.',
  weak_password: 'Please choose a stronger password.',
  email_address_invalid: 'Please enter a real email address.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  over_email_send_rate_limit: 'Too many emails sent. Please try again later.',
};

// Messages we wrote ourselves, so they are safe to show
export class AuthMessage extends Error {}

export function friendlyError(error: unknown): string {
  if (error instanceof AuthMessage) return error.message;

  // Show the real error only to you, while developing
  if (import.meta.env.DEV) console.error(error);

  const { code, name } = (error ?? {}) as { code?: string; name?: string };
  if (name === 'AuthRetryableFetchError') {
    return 'Cannot connect. Check your internet and try again.';
  }
  return (code && messages[code]) || 'Something went wrong. Please try again.';
}

export async function safely<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task();
  } catch (error) {
    throw new AuthMessage(friendlyError(error));
  }
}