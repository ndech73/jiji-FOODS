import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { isUserRole, userRoles } from '../../../types/auth';
import type { UserRole } from '../../../types/auth';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import { register } from '../auth.service';
import './auth.css';

const roleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Customer',
  VENDOR: 'Vendor',
  RIDER: 'Rider',
};

export function RegisterPage() {
  const { user, isReady, sessionError, signIn } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedRole = searchParams.get('role')?.toUpperCase();
  const [role, setRole] = useState<UserRole>(
    isUserRole(requestedRole) ? requestedRole : 'CUSTOMER',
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
    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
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
      if (response.user.role !== role) {
        throw new Error('The server did not create an account with the selected role.');
      }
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
      title="Create your account"
      description="Choose how you would like to take part in the Jiji Foods community."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {sessionError && <Notice tone="error">{sessionError}</Notice>}
        <label>
          I am joining as a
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
          Full name
          <input
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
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
            minLength={8}
            placeholder="At least 8 characters"
            required
          />
        </label>
        <label>
          Confirm password
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={8}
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
