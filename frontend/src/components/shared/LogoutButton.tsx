import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';

export function LogoutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <button
      className="logout-button"
      type="button"
      onClick={() => {
        signOut();
        navigate('/', { replace: true });
      }}
    >
      Sign out <span aria-hidden="true">↗</span>
    </button>
  );
}
