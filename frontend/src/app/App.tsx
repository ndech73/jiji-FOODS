import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from './router';
import { useAuth } from './providers/AuthProvider';
import { Notice } from '../components/shared/Notice';

function AppContent() {
  const { sessionError } = useAuth();

  return (
    <>
      {sessionError && <Notice tone="error">{sessionError}</Notice>}
      <AppRouter />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
