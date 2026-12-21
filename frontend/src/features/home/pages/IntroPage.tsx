import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { dashboardPath } from '../../../app/routes';
import { InstallAppButton } from '../../pwa/InstallAppButton';
import ugaliFishImage from '../../../assets/images/kenyan-ugali-fish.jpg';
import './IntroPage.css';

const roles = [
  { role: 'customer', title: 'Order food', text: 'I am hungry' },
  { role: 'vendor', title: 'Sell food', text: 'I have a kitchen' },
  { role: 'rider', title: 'Deliver food', text: 'I ride and earn' },
];

export function IntroPage() {
  const { user, isReady } = useAuth();

  return (
    <main className="intro">
      <div className="intro__top">
        <p className="brand">
          jiji<span>foods</span>
        </p>
        <InstallAppButton />
        <div className="intro__plate">
          <img
            src={ugaliFishImage}
            alt="Kenyan ugali served with fried fish and kachumbari"
          />
        </div>
      </div>

      <div className="intro__bottom">
        <h1>
          Local flavour,
          <br />
          delivered.
        </h1>

        {!isReady ? (
          <p role="status">Getting things ready…</p>
        ) : user ? (
          <Link
            className="button button--primary button--wide"
            to={dashboardPath(user.role)}
          >
            My dashboard
          </Link>
        ) : (
          <>
            {roles.map((item) => (
              <Link
                key={item.role}
                className="intro__card"
                to={`/register?role=${item.role}`}
              >
                <strong>{item.title} →</strong>
                <span>{item.text}</span>
              </Link>
            ))}
            <Link className="text-link intro__signin" to="/login">
              I already have an account
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
