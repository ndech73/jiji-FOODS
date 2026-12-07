import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import { requestPasswordReset } from '../auth.service';
import './auth.css';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const result = await requestPasswordReset({ email: email.trim() });
      setMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to request a password reset.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter the email address linked to your account and we will request a reset link."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="success">{message}</Notice>}
        <button className="button button--primary button--wide" disabled={submitting}>
          {submitting ? 'Sending request…' : 'Send reset link'}
        </button>
        <p className="auth-switch"><Link to="/login">Return to sign in</Link></p>
      </form>
    </AuthFrame>
  );
}
