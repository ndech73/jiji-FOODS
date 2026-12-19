import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { isPublicRole } from '../../../types/auth';
import type { PublicRole } from '../../../types/auth';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import { PasswordChecklist } from '../components/PasswordChecklist';
import { RolePicker } from '../components/RolePicker';
import { SocialButtons } from '../components/SocialButtons';
import { register } from '../auth.service';
import { validateEmail, validateName, validatePassword } from '../validation';
import './auth.css';

export function RegisterPage() {
  const { user, isReady, sessionError, signIn } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedRole = searchParams.get('role')?.toUpperCase();
  const [role, setRole] = useState<PublicRole>(
    isPublicRole(requestedRole) ? requestedRole : 'CUSTOMER',
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  if (!isReady) {
    return (
      <AuthFrame
        eyebrow="Join the table"
        title="Checking your account"
        description="Restoring your secure session."
      >
        <p role="status">Please wait…</p>
      </AuthFrame>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const problem =
      validateName(name) ||
      validateEmail(email) ||
      validatePassword(password) ||
      (password !== confirmPassword ? 'Your passwords do not match.' : '');
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    try {
      const response = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      signIn(response);
      navigate(dashboardPath(response.user.role), { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to create your account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Join the table"
      title="Create account"
      description="Pick how you want to join Jiji Foods."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {sessionError && <Notice tone="error">{sessionError}</Notice>}
        <RolePicker
          legend="I am joining as a"
          value={role}
          onChange={(next) => {
            if (isPublicRole(next)) setRole(next);
          }}
        />
        <SocialButtons role={role} />
        <label>
          Full name
          <input
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            placeholder="Your name"
            required
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            maxLength={72}
            placeholder="Make it strong"
            required
          />
        </label>
        <PasswordChecklist password={password} />
        <label>
          Confirm password
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            maxLength={72}
            placeholder="Enter your password again"
            required
          />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button className="button button--primary button--wide" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to={`/login?role=${role}`}>Sign in</Link>
        </p>
      </form>
    </AuthFrame>
  );
}