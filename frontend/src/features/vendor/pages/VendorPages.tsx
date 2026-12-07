import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { updateVendorProfile } from '../vendor.service';

export function VendorOverviewPage() {
  const { user } = useAuth();

  return (
    <>
      <PageHeading
        eyebrow="Business overview"
        title={`Good day, ${user?.name.split(' ')[0] ?? 'there'}`}
        description="A clear view of your kitchen's activity and the work ahead."
      />
      <div className="vendor-welcome">
        <div>
          <span className="eyebrow">Your Jiji Foods workspace</span>
          <h2>{user?.shop_name || 'Let’s set up your store'}</h2>
          <p>Keep your menu fresh and stay close to each order.</p>
        </div>
        <span aria-hidden="true">✳</span>
      </div>
      <div className="vendor-metrics">
        <article>
          <span>Menu items</span>
          <strong>—</strong>
          <small>Product catalog is not connected yet</small>
        </article>
        <article>
          <span>Orders</span>
          <strong>—</strong>
          <small>Order processing is not connected yet</small>
        </article>
        <article className="vendor-metric--muted">
          <span>Sales & earnings</span>
          <strong>—</strong>
          <small>Needs an analytics API</small>
        </article>
      </div>
      <UnavailableFeature feature="Vendor order feed and business analytics" />
    </>
  );
}

export function VendorProfilePage() {
  const { user, updateUser } = useAuth();
  const [shopName, setShopName] = useState(user?.shop_name ?? '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const result = await updateVendorProfile(shopName.trim());
      const nextUser = { ...user, shop_name: result.shop_name };
      updateUser(nextUser);
      setShopName(result.shop_name);
      setMessage('Your store name has been saved.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to save the store name.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Business identity"
        title="Store profile"
        description="Keep the essentials about your kitchen up to date."
      />
      <form className="vendor-profile-form" onSubmit={handleSubmit}>
        <div>
          <span className="eyebrow">Account details</span>
          <h2>Your kitchen on Jiji</h2>
        </div>
        <label>
          Business name
          <input
            value={shopName}
            onChange={(event) => setShopName(event.target.value)}
            placeholder="Your restaurant or shop name"
            required
            maxLength={160}
          />
        </label>
        <label>
          Contact name
          <input value={user?.name ?? ''} readOnly />
        </label>
        <label>
          Email address
          <input value={user?.email ?? ''} readOnly />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="success">{message}</Notice>}
        <button className="button button--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save store name'}
        </button>
      </form>
    </>
  );
}

export function VendorProductsPage() {
  return (
    <>
      <PageHeading
        eyebrow="The things you make"
        title="Menu & products"
        description="Product catalog tools will be connected after the database model and inventory workflows are defined."
      />
      <UnavailableFeature feature="Add, edit, remove, and update product availability" />
    </>
  );
}

export function VendorOrdersPage() {
  return (
    <>
      <PageHeading
        eyebrow="Service with care"
        title="Customer orders"
        description="Order management will be connected when the order lifecycle is defined."
      />
      <UnavailableFeature feature="Receiving orders and updating fulfilment status" />
    </>
  );
}

export function VendorEarningsPage() {
  return (
    <>
      <PageHeading
        eyebrow="Know your numbers"
        title="Sales & earnings"
        description="Business performance tools will appear here when the reporting API is ready."
      />
      <UnavailableFeature feature="Sales analytics, payouts, and earnings" />
    </>
  );
}
