import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { isUserRole, userRoles } from '../../../types/auth';
import type { UserRole } from '../../../types/auth';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import { signIn } from '../auth.service';
import './auth.css';

const roleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  VENDOR: 'Vendor',
  RIDER: 'Rider',
};

export function LoginPage() {
  const { user, isReady, sessionError, signIn: saveSession } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedRole = searchParams.get('role')?.toUpperCase();
  const initialRole = isUserRole(requestedRole) ? requestedRole : 'CUSTOMER';
  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  if (!isReady) {
    return (
      <AuthFrame
        eyebrow="Welcome back"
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
    setSubmitting(true);

    try {
      const response = await signIn({ email: email.trim(), password, role });
      if (response.user.role !== role) {
        throw new Error(
          `This account is registered as a ${roleLabels[response.user.role].toLowerCase()}.`,
        );
      }
      saveSession(response);
      navigate(dashboardPath(response.user.role), { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Choose your account type, then continue with your email and password."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {sessionError && <Notice tone="error">{sessionError}</Notice>}
        <label>
          Account type
          <select
            value={role}
            onChange={(event) => {
              const nextRole = event.target.value;
              if (isUserRole(nextRole)) setRole(nextRole);
            }}
          >
            {userRoles.map((userRole) => (
              <option key={userRole} value={userRole}>
                {roleLabels[userRole]}
              </option>
            ))}
          </select>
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
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="auth-form__meta">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="button button--primary button--wide" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="auth-switch">
          New to Jiji Foods?{' '}
          <Link to={`/register?role=${role}`}>Create an account</Link>
        </p>
      </form>
    </AuthFrame>
  );
}
