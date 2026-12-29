import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

// Loads data now, then again every 30 seconds
export function useLiveData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = () =>
      apiRequest<T>(path)
        .then((result) => {
          if (!active) return;
          setData(result);
          setError('');
        })
        .catch(() => {
          if (active) setError('Could not load your numbers.');
        });
    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [path]);

  return { data, error };
}