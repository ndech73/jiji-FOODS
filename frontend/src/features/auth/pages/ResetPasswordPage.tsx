import { Link, useSearchParams } from 'react-router-dom';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import './auth.css';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  return (
    <AuthFrame
      eyebrow="Account recovery"
      title="Choose a new password"
      description="Password reset links are not active until email delivery is configured."
    >
      <div className="auth-form">
        {!token && <Notice tone="error">The reset link is missing its token.</Notice>}
        {token && <UnavailableFeature feature="Secure password reset" />}
        <p className="auth-switch">
          <Link to="/login">Return to sign in</Link>
        </p>
      </div>
    </AuthFrame>
  );
}
