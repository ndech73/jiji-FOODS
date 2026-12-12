import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { AuthFrame } from '../../auth/components/AuthFrame';

export function IntroPage() {
  const { user, isReady } = useAuth();

  if (user) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return (
    <AuthFrame
      eyebrow="Welcome to Jiji Foods"
      title="Good food brings us together."
      description="Discover local flavour, grow your food business, or deliver great meals to your community."
    >
      {!isReady ? (
        <p role="status">Checking your account…</p>
      ) : (
        <div className="auth-form">
          <Link className="button button--primary button--wide" to="/register">
            Get started
          </Link>
          <Link className="button button--outline button--wide" to="/login">
            Sign in
          </Link>
          <p className="auth-switch">
            Learn more about Jiji Foods? <Link to="/">Visit our website</Link>
          </p>
        </div>
      )}
    </AuthFrame>
  );
}
