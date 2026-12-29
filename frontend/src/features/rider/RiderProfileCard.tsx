import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../app/providers/AuthProvider';
import { Notice } from '../../components/shared/Notice';
import { apiRequest } from '../../services/api';
import { uploadRiderPhoto } from './rider-photo';
import './rider-card.css';

interface Profile {
  phone: string | null;
  plateNumber: string | null;
  photoUrl: string | null;
}

export function RiderProfileCard() {
  const { user } = useAuth();
  const [saved, setSaved] = useState<Profile>();
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<Profile>('/api/rider/profile')
      .then(setSaved)
      .catch(() => setError('Could not load your profile.'));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const photoUrl = photo ? await uploadRiderPhoto(String(user.id), photo) : undefined;
      const result = await apiRequest<Profile>('/api/rider/profile', {
        method: 'PUT',
        body: JSON.stringify({
          phone: form.get('phone'),
          plateNumber: form.get('plateNumber'),
          photoUrl,
        }),
      });
      setSaved(result);
      setPhoto(null);
      setEditing(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  if (!saved) return error ? <Notice tone="error">{error}</Notice> : null;
  const complete = saved.phone && saved.plateNumber && saved.photoUrl;

  return (
    <section className="rider-card">
      <div className="rider-card__top">
        {saved.photoUrl ? (
          <img src={saved.photoUrl} alt="Your profile" />
        ) : (
          <span className="rider-card__blank">{user?.name.charAt(0).toUpperCase()}</span>
        )}
        <div>
          <strong>{user?.name}</strong>
          <small>{saved.plateNumber ?? 'No number plate yet'}</small>
          <small>{saved.phone ?? 'No phone yet'}</small>
        </div>
      </div>
      {!complete && !editing && <p>Finish your profile so people can recognise you.</p>}
      {editing ? (
        <form onSubmit={save}>
          <label>
            Phone number
            <input name="phone" type="tel" required defaultValue={saved.phone ?? ''} placeholder="0712345678" />
          </label>
          <label>
            Number plate
            <input name="plateNumber" required defaultValue={saved.plateNumber ?? ''} placeholder="KMFA 123A" />
          </label>
          <label>
            Photo of your face
            <input type="file" accept="image/*" required={!saved.photoUrl} onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} />
          </label>
          {error && <Notice tone="error">{error}</Notice>}
          <button className="button button--primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      ) : (
        <button type="button" className="button button--outline" onClick={() => setEditing(true)}>
          Edit profile
        </button>
      )}
    </section>
  );
}
