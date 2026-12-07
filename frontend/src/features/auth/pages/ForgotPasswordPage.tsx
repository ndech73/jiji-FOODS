import { Link } from 'react-router-dom';
import { Notice } from '../../../components/shared/Notice';
import { AuthFrame } from '../components/AuthFrame';
import './auth.css';

export function ForgotPasswordPage() {
  return (
    <AuthFrame
      eyebrow="Account recovery"
      title="Reset your password"
      description="Account recovery will be enabled once a secure email delivery provider is configured."
    >
      <div className="auth-form">
        <Notice>
          Password reset is not active; no reset email or token is being generated.
        </Notice>
        <p className="auth-switch">
          <Link to="/login">Return to sign in</Link>
        </p>
      </div>
    </AuthFrame>
  );
}
