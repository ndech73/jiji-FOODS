export const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'A small letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'A capital letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'A number', test: (p: string) => /[0-9]/.test(p) },
];

export function validateName(name: string): string {
  const value = name.trim();
  if (value.length < 2 || value.length > 100) return 'Enter your full name.';
  if (!/^[\p{L}\p{M}' .-]+$/u.test(value)) return 'Your name has characters we cannot use.';
  return '';
}

export function validateEmail(email: string): string {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? ''
    : 'Enter a valid email address.';
}

export function validatePassword(password: string): string {
  if (password.length > 72) return 'Your password is too long.';
  return passwordRules.every((rule) => rule.test(password))
    ? ''
    : 'Your password does not meet all the rules.';
}