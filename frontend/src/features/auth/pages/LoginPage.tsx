import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { isUserRole, publicRoles } from '../../../types/auth';
import type { UserRole } from '../../../types/auth';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import { RolePicker } from '../components/RolePicker';
import { SocialButtons } from '../components/SocialButtons';
import { signIn } from '../auth.service';
import './auth.css';

export function LoginPage() {
  const { user, isReady, sessionError, signIn: saveSession } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedRole = searchParams.get('role')?.toUpperCase();
  const [role, setRole] = useState<UserRole>(
    isUserRole(requestedRole) ? requestedRole : 'CUSTOMER',
  );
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
          `This account is registered as a ${response.user.role.toLowerCase()}.`,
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
      title="Sign in"
      description="Good food is waiting for you."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {sessionError && <Notice tone="error">{sessionError}</Notice>}
        <RolePicker
          legend="Sign in as"
          value={role}
          onChange={setRole}
          roles={role === 'ADMIN' ? ['ADMIN'] : publicRoles}
        />
        <SocialButtons role={role} />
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
        <div className="auth-form__meta">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        <button className="button button--primary button--wide" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        {role === 'ADMIN' ? (
          <p className="auth-switch">
            Not on the team?{' '}
            <Link to="/login" onClick={() => setRole('CUSTOMER')}>
              Back to normal sign in
            </Link>
          </p>
        ) : (
          <>
            <p className="auth-switch">
              New to Jiji Foods?{' '}
              <Link to={`/register?role=${role}`}>Create an account</Link>
            </p>
            <p className="auth-switch">
              Part of the Jiji team?{' '}
              <Link to="/login?role=ADMIN" onClick={() => setRole('ADMIN')}>
                Staff sign in
              </Link>
            </p>
          </>
        )}
      </form>
    </AuthFrame>
  );
}