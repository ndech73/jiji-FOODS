import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CircleUserRound, LogOut, UserRound } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import './account-menu.css';

// Where each kind of person finds their profile. Staff have no profile page yet.
const profilePages: Record<string, string> = {
  CUSTOMER: '/customer/profile',
  VENDOR: '/vendor/profile',
  RIDER: '/rider', // the profile card is on the rider's Home page
};

// An account icon that opens a small menu: Profile and Sign out
export function LogoutButton() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [place, setPlace] = useState<CSSProperties | null>(null); // null means closed
  const box = useRef<HTMLDivElement>(null);
  const profile = user ? profilePages[user.role] : undefined;

  // Close after moving to another page
  useEffect(() => setPlace(null), [pathname]);

  // Close when the person taps somewhere else, presses Escape or scrolls
  useEffect(() => {
    if (!place) return;
    const close = () => setPlace(null);
    const onTap = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onTap);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onTap);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
    };
  }, [place]);

  function toggle(button: HTMLElement) {
    if (place) {
      setPlace(null);
      return;
    }
    const at = button.getBoundingClientRect();
    // Open upwards near the bottom of the screen, and stay inside its sides
    const up = at.top > window.innerHeight / 2;
    const left = Math.max(8, Math.min(at.left, window.innerWidth - 188));
    setPlace(
      up
        ? { left, bottom: window.innerHeight - at.top + 8 }
        : { left, top: at.bottom + 8 },
    );
  }

  return (
    <div className="account-menu" ref={box}>
      <button
        className="logout-button"
        type="button"
        aria-label="Account menu"
        aria-expanded={place !== null}
        onClick={(event) => toggle(event.currentTarget)}
      >
        <CircleUserRound size={28} aria-hidden="true" />
      </button>
      {place && (
        <div className="account-menu__list" style={place}>
          {profile && (
            <Link to={profile} onClick={() => setPlace(null)}>
              <UserRound size={18} aria-hidden="true" />
              Profile
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate('/', { replace: true });
            }}
          >
            <LogOut size={18} aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}