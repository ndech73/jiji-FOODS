import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath, roleLoginPaths } from '../../../app/routes';
import './intropage.css';

export function IntroPage() {
  const { user } = useAuth();

  return (
    <main className="intro">
      <div className="intro__top">
        <p className="brand">
          jiji<span>foods</span>
        </p>
        <div className="intro__plate">
          <img src="/food.jpg" alt="A plate of Kenyan food" />
        </div>
      </div>

      <div className="intro__bottom">
        <h1>
          Hungry?
          <br />
          Your jirani is cooking.
        </h1>
        <p>Local flavour, delivered.</p>

        <div className="intro__actions">
          {user ? (
            <Link className="button button--primary" to={dashboardPath(user.role)}>
              My dashboard
            </Link>
          ) : (
            <>
              <Link className="button button--primary" to="/register?role=customer">
                Order food
              </Link>
              <Link className="text-link" to={roleLoginPaths.CUSTOMER}>
                I already have an account
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}