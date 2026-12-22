import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { InstallAppButton } from '../../pwa/InstallAppButton';
import heroImage from '../../../assets/images/intro-hero.jpg';
import './IntroPage.css';

const roles = [
  { role: 'customer', title: 'Order food', text: 'I am hungry' },
  { role: 'vendor', title: 'Sell food', text: 'I have a kitchen' },
  { role: 'rider', title: 'Deliver food', text: 'I ride and earn' },
];

// How long "Welcome back" stays on screen before the dashboard opens (in milliseconds)
const WELCOME_MS = 2400;

export function IntroPage() {
  const { user, isReady } = useAuth();
  const navigate = useNavigate();

  const destination = user ? dashboardPath(user.role) : null;
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? '';

  // A registered person does not press anything. The dashboard opens by itself.
  useEffect(() => {
    if (!destination) return;
    const timer = window.setTimeout(() => {
      navigate(destination, { replace: true });
    }, WELCOME_MS);
    return () => window.clearTimeout(timer);
  }, [destination, navigate]);

  return (
    <main className="intro">
      <div className="intro__hero" aria-hidden="true">
        <img src={heroImage} alt="" />
      </div>

      <div className="intro__install">
        <InstallAppButton />
      </div>

      <div className="intro__content">
        <p className="brand intro__brand">
          jiji<span>foods</span>
        </p>

        <h1 className="intro__title">
          Local flavour,
          <br />
          delivered.
        </h1>

        {!isReady ? (
          <p className="intro__note" role="status">
            Getting things ready…
          </p>
        ) : user ? (
          <div className="intro__welcome">
            <p className="intro__welcome-label">Welcome back</p>
            {firstName && <p className="intro__welcome-name">{firstName}</p>}
            <div className="intro__bar" aria-hidden="true">
              <span />
            </div>
            <p className="intro__note" role="status">
              Opening your dashboard
            </p>
          </div>
        ) : (
          <div className="intro__actions">
            {roles.map((item) => (
              <Link
                key={item.role}
                className="intro__card"
                to={`/register?role=${item.role}`}
              >
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            ))}
            <Link className="intro__signin" to="/login">
              I already have an account
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
