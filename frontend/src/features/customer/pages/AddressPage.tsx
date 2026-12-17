import { useEffect, useState, type FormEvent } from 'react';
import { Notice } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { getDelivery, saveDelivery, type Delivery } from '../customer.service';

export function CustomerAddressesPage() {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getDelivery()
      .then((result) => active && setDelivery(result))
      .catch(() => active && setError('Could not load your details. Refresh the page.'));
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!delivery) return;
    setBusy(true);
    setMessage('');
    setError('');
    try {
      setDelivery(await saveDelivery(delivery));
      setMessage('Saved.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="A familiar doorstep"
        title="Delivery address"
        description="Save it once. We fill it in for you in the cart."
      />
      {error && <Notice tone="error">{error}</Notice>}
      {message && <Notice tone="success">{message}</Notice>}
      {!delivery && !error && <Notice>Loading…</Notice>}
      {delivery && (
        <form
          onSubmit={handleSubmit}
          style={{ display: 'grid', gap: '0.8rem', maxWidth: '26rem' }}
        >
          <label style={{ display: 'grid', gap: '0.3rem' }}>
            Phone number
            <input
              type="tel"
              required
              placeholder="0712345678"
              value={delivery.phone}
              onChange={(event) =>
                setDelivery({ ...delivery, phone: event.target.value })
              }
            />
          </label>
          <label style={{ display: 'grid', gap: '0.3rem' }}>
            Delivery address
            <input
              required
              minLength={5}
              maxLength={300}
              value={delivery.address}
              onChange={(event) =>
                setDelivery({ ...delivery, address: event.target.value })
              }
            />
          </label>
          <button className="button button--primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
    </>
  );
}