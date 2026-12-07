import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice, UnavailableFeature } from '../../../components/shared/Notice';
import { PageHeading } from '../../../components/shared/PageHeading';
import { getVendorMenu, getVendorOrders, updateVendorProfile } from '../vendor.service';
import type { VendorMenuItem, VendorOrder } from '../vendor.types';

function useVendorWorkspace(scope: 'menu' | 'orders' | 'both' = 'both') {
  const { user } = useAuth();
  const vendorId = user?.id;
  const [menu, setMenu] = useState<VendorMenuItem[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [menuError, setMenuError] = useState('');
  const [ordersError, setOrdersError] = useState('');

  useEffect(() => {
    if (vendorId === undefined) return;
    let active = true;
    if (scope !== 'orders') {
      getVendorMenu(vendorId)
        .then((result) => { if (active) setMenu(result); })
        .catch((error: unknown) => {
          if (active) setMenuError(error instanceof Error ? error.message : 'Could not load menu.');
        });
    }
    if (scope !== 'menu') {
      getVendorOrders(vendorId)
        .then((result) => { if (active) setOrders(result); })
        .catch((error: unknown) => {
          if (active) setOrdersError(error instanceof Error ? error.message : 'Could not load orders.');
        });
    }
    return () => { active = false; };
  }, [vendorId, scope]);

  return { vendorId, menu, orders, menuError, ordersError };
}

export function VendorOverviewPage() {
  const { user } = useAuth();
  const { menu, orders, menuError, ordersError } = useVendorWorkspace();

  return (
    <>
      <PageHeading eyebrow="Business overview" title={`Good day, ${user?.name.split(' ')[0] ?? 'there'}`} description="A clear view of your kitchen's activity and the work ahead." />
      <div className="vendor-welcome">
        <div><span className="eyebrow">Your Jiji Foods workspace</span><h2>{user?.shop_name || 'Let’s set up your store'}</h2><p>Keep your menu fresh and stay close to each order.</p></div>
        <span aria-hidden="true">✳</span>
      </div>
      <div className="vendor-metrics">
        <article><span>Menu items</span><strong>{menu.length}</strong><small>From your current menu</small></article>
        <article><span>Orders</span><strong>{orders.length}</strong><small>From your vendor order feed</small></article>
        <article className="vendor-metric--muted"><span>Sales & earnings</span><strong>—</strong><small>Needs an analytics API</small></article>
      </div>
      {menuError && <Notice tone="error">Menu could not be loaded ({menuError}).</Notice>}
      {ordersError && <Notice tone="error">Orders could not be loaded ({ordersError}).</Notice>}
      <section className="vendor-panel">
        <div className="section-title-row"><div><span className="eyebrow">Your recent activity</span><h2>Latest orders</h2></div></div>
        {orders.length === 0 && !ordersError ? (
          <p className="muted-copy">No orders are available from the current vendor feed.</p>
        ) : (
          <div className="vendor-order-list">
            {orders.slice(0, 4).map((order) => <div key={order.id}><strong>Order #{order.id}</strong><span>{order.status}</span></div>)}
          </div>
        )}
      </section>
    </>
  );
}

export function VendorProfilePage() {
  const { user, signIn } = useAuth();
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
      const result = await updateVendorProfile({ vendor_id: user.id, shop: shopName.trim() });
      const nextUser = { ...user, shop_name: result.shop_name };
      signIn(nextUser);
      setShopName(result.shop_name);
      setMessage('Your store name has been saved.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save the store name.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="Business identity" title="Store profile" description="Keep the essentials about your kitchen up to date." />
      <form className="vendor-profile-form" onSubmit={handleSubmit}>
        <div><span className="eyebrow">Account details</span><h2>Your kitchen on Jiji</h2></div>
        <label>Business name<input value={shopName} onChange={(event) => setShopName(event.target.value)} placeholder="Your restaurant or shop name" required /></label>
        <label>Contact name<input value={user?.name ?? ''} readOnly /></label>
        <label>Email address<input value={user?.email ?? ''} readOnly /></label>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="success">{message}</Notice>}
        <button className="button button--primary" disabled={saving}>{saving ? 'Saving…' : 'Save store name'}</button>
      </form>
    </>
  );
}

export function VendorProductsPage() {
  const { vendorId, menu, menuError } = useVendorWorkspace('menu');

  return (
    <>
      <PageHeading eyebrow="The things you make" title="Menu & products" description="Review the menu currently returned for your vendor account." />
      {menuError && <Notice tone="error">Menu could not be loaded ({menuError}).</Notice>}
      {!menuError && menu.length === 0 && <p className="muted-copy">No menu items were returned for this store.</p>}
      {menu.length > 0 && (
        <div className="vendor-product-list">
          {menu.map((item) => (
            <article key={item.id}><div><span className="product-kicker">Menu item</span><h2>{item.name}</h2><span className="muted-copy">Product #{item.id}</span></div><strong>Ksh {item.price}</strong></article>
          ))}
        </div>
      )}
      {vendorId !== undefined && <UnavailableFeature feature="Add, edit, remove, and update product availability" />}
    </>
  );
}

export function VendorOrdersPage() {
  const { orders, ordersError } = useVendorWorkspace('orders');

  return (
    <>
      <PageHeading eyebrow="Service with care" title="Customer orders" description="Review the order statuses returned by your vendor account." />
      {ordersError && <Notice tone="error">Orders could not be loaded ({ordersError}).</Notice>}
      {!ordersError && orders.length === 0 && <p className="muted-copy">No orders were returned for this vendor.</p>}
      <div className="vendor-order-list">
        {orders.map((order) => <article key={order.id}><div><span className="product-kicker">Order</span><h2>#{order.id}</h2></div><span className="order-status">{order.status}</span></article>)}
      </div>
      <UnavailableFeature feature="Accepting orders and updating fulfilment status" />
    </>
  );
}

export function VendorEarningsPage() {
  return (
    <>
      <PageHeading eyebrow="Know your numbers" title="Sales & earnings" description="Business performance tools will appear here when the reporting API is ready." />
      <UnavailableFeature feature="Sales analytics, payouts, and earnings" />
    </>
  );
}
