import React, { useEffect, useState } from 'react';
import { ArrowRight, Package, Plus, RefreshCw, ShieldCheck, Tag, Truck, Users } from 'lucide-react';
import { api } from '../services/api.js';
import { money } from '../services/features.js';

export default function AdminPage({ session, onRequireAuth, notify }) {
  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [abandoned, setAbandoned] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Tracking form state per order
  const [trackingDraft, setTrackingDraft] = useState({});

  const loadAll = async () => {
    if (!session?.token) return;
    setLoading(true);
    setError('');
    try {
      const [d, o, p, c, a] = await Promise.all([
        api('/api/admin/dashboard', { token: session.token }),
        api('/api/admin/orders', { token: session.token }),
        api('/api/admin/products', { token: session.token }),
        api('/api/admin/coupons', { token: session.token }),
        api('/api/admin/abandoned-carts', { token: session.token }),
      ]);
      setStats(d);
      setOrders(o.orders || []);
      setProducts(p.items || []);
      setCoupons(c.coupons || []);
      setAbandoned(a.abandonedCarts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [session?.token]);

  const updateOrderStatus = async (orderId, status) => {
    try {
      const { order } = await api(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        token: session.token,
        body: { status },
      });
      setOrders(prev => prev.map(o => (o._id === orderId ? { ...o, status: order.status } : o)));
      notify(`Order updated to ${status}.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const saveTracking = async orderId => {
    const draft = trackingDraft[orderId];
    if (!draft?.carrier || !draft?.trackingId) return notify('Enter carrier and tracking ID.');
    try {
      const { order } = await api(`/api/admin/orders/${orderId}/tracking`, {
        method: 'PATCH',
        token: session.token,
        body: { carrier: draft.carrier, trackingId: draft.trackingId, ...(draft.url ? { url: draft.url } : {}) },
      });
      setOrders(prev => prev.map(o => (o._id === orderId ? { ...o, tracking: order.tracking, status: order.status } : o)));
      notify('Tracking updated & order marked shipped.');
    } catch (err) {
      notify(err.message);
    }
  };

  const updateReturnStatus = async (orderId, status) => {
    try {
      const { order } = await api(`/api/admin/orders/${orderId}/return`, {
        method: 'PATCH',
        token: session.token,
        body: { status },
      });
      setOrders(prev => prev.map(o => (o._id === orderId ? { ...o, returnRequest: order.returnRequest } : o)));
      notify(`Return marked ${status}.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const createCoupon = async e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const body = {
        code: String(f.get('code') || '').trim().toUpperCase(),
        description: String(f.get('description') || '').trim(),
        type: f.get('type'),
        value: Number(f.get('value')),
        minOrder: Number(f.get('minOrder') || 0),
        ...(f.get('maxDiscount') ? { maxDiscount: Number(f.get('maxDiscount')) } : {}),
      };
      const { coupon } = await api('/api/admin/coupons', { method: 'POST', token: session.token, body });
      setCoupons(prev => [coupon, ...prev]);
      e.currentTarget.reset();
      notify(`Coupon ${coupon.code} created.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const createProduct = async e => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || '').trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    try {
      const body = {
        name,
        slug,
        description: String(f.get('description') || '').trim(),
        category: f.get('category'),
        type: String(f.get('type') || '').trim(),
        price: Number(f.get('price')),
        stock: Number(f.get('stock') || 10),
        images: [{ url: String(f.get('imageUrl') || '').trim(), alt: name }],
      };
      const { product } = await api('/api/admin/products', { method: 'POST', token: session.token, body });
      setProducts(prev => [product, ...prev]);
      e.currentTarget.reset();
      notify(`${product.name} added to catalog.`);
    } catch (err) {
      notify(err.message);
    }
  };

  const archiveProduct = async id => {
    try {
      await api(`/api/admin/products/${id}`, { method: 'DELETE', token: session.token });
      setProducts(prev => prev.map(p => (p._id === id ? { ...p, active: false } : p)));
      notify('Product archived.');
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <section className="page-container section-pad">
      <div className="page-hero-banner admin-banner">
        <div>
          <div className="eyebrow"><span /> MAHALAKSHMI ADMIN CONSOLE</div>
          <h1>Store <span className="grad-text">Operations</span></h1>
          <p>Manage inventory, order fulfillment, tracking, returns, coupons, and abandoned carts.</p>
        </div>
        {session && (
          <button type="button" className="button button-outline" onClick={loadAll} disabled={loading}>
            <RefreshCw size={14} /> {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        )}
      </div>

      {!session ? (
        <div className="page-empty-card">
          <h3>Admin sign-in required</h3>
          <p>Sign in with an administrator account to access live store metrics and order fulfillment.</p>
          <button type="button" className="button button-maroon" onClick={onRequireAuth}>
            Sign in as Admin <ArrowRight size={15} />
          </button>
        </div>
      ) : error ? (
        <div className="page-empty-card">
          <h3>Access Notice</h3>
          <p>{error}</p>
          <button type="button" className="button button-outline" onClick={loadAll}>Retry</button>
        </div>
      ) : (
        <>
          {stats && (
            <div className="admin-kpis">
              <div className="admin-kpi"><span>Total Sales</span><strong>{money(stats.sales)}</strong></div>
              <div className="admin-kpi"><span>Orders</span><strong>{stats.orders}</strong></div>
              <div className="admin-kpi"><span>Active Products</span><strong>{stats.products}</strong></div>
              <div className="admin-kpi"><span>Customers</span><strong>{stats.customers}</strong></div>
            </div>
          )}

          <div className="rail-chips" style={{ justifyContent: 'flex-start', marginTop: 22 }}>
            <button type="button" className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
              <Truck size={14} /> Orders <i>{orders.length}</i>
            </button>
            <button type="button" className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
              <Package size={14} /> Products <i>{products.length}</i>
            </button>
            <button type="button" className={tab === 'coupons' ? 'active' : ''} onClick={() => setTab('coupons')}>
              <Tag size={14} /> Coupons <i>{coupons.length}</i>
            </button>
            <button type="button" className={tab === 'abandoned' ? 'active' : ''} onClick={() => setTab('abandoned')}>
              <Users size={14} /> Abandoned Carts <i>{abandoned.length}</i>
            </button>
          </div>

          {tab === 'orders' && (
            <div className="orders-list" style={{ maxHeight: 'none' }}>
              {orders.length === 0 && <div className="orders-empty">No orders found yet.</div>}
              {orders.map(o => (
                <div className="order-card" key={o._id}>
                  <div className="order-head">
                    <div>
                      <b>{o.orderNumber || o._id.slice(-6).toUpperCase()} · {o.user?.name || o.address?.fullName}</b>
                      <small>{o.user?.email} · {o.paymentMethod === 'cod' ? 'COD' : 'Razorpay'} · {money(o.total)}</small>
                    </div>
                    <span className={`order-badge status-${o.status}`}>{o.status}</span>
                  </div>
                  <div className="admin-row-actions">
                    {['processing', 'shipped', 'delivered'].map(st => (
                      <button key={st} type="button" className="button button-outline" onClick={() => updateOrderStatus(o._id, st)}>
                        Mark {st}
                      </button>
                    ))}
                  </div>
                  <div className="return-box" style={{ flexWrap: 'wrap' }}>
                    <input
                      placeholder="Carrier (e.g. BlueDart)"
                      value={trackingDraft[o._id]?.carrier ?? o.tracking?.carrier ?? ''}
                      onChange={e => setTrackingDraft(d => ({ ...d, [o._id]: { ...d[o._id], carrier: e.target.value } }))}
                    />
                    <input
                      placeholder="Tracking ID"
                      value={trackingDraft[o._id]?.trackingId ?? o.tracking?.trackingId ?? ''}
                      onChange={e => setTrackingDraft(d => ({ ...d, [o._id]: { ...d[o._id], trackingId: e.target.value } }))}
                    />
                    <button type="button" className="button button-dark" onClick={() => saveTracking(o._id)}>Save Tracking</button>
                  </div>
                  {o.returnRequest?.requested && (
                    <div className="admin-return-bar">
                      <span><ShieldCheck size={14} /> Return ({o.returnRequest.status}): {o.returnRequest.reason}</span>
                      <div>
                        {['approved', 'rejected', 'refunded'].map(rs => (
                          <button key={rs} type="button" className="text-link" onClick={() => updateReturnStatus(o._id, rs)}>{rs}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'products' && (
            <div className="admin-split">
              <form className="admin-form-card" onSubmit={createProduct}>
                <h3><Plus size={16} /> Add Product</h3>
                <input name="name" placeholder="Product name" required minLength={2} />
                <select name="category" defaultValue="Sarees">
                  <option value="Sarees">Sarees</option>
                  <option value="Jewellery">Jewellery</option>
                </select>
                <input name="type" placeholder="Type (e.g. Silk, Kundan, Jhumkas)" required />
                <input name="price" type="number" placeholder="Price (₹)" required min={1} />
                <input name="stock" type="number" placeholder="Stock" defaultValue={10} min={0} />
                <input name="imageUrl" type="url" placeholder="Image URL (https://...)" required />
                <textarea name="description" placeholder="Short description (min 10 chars)" required minLength={10} rows={3} />
                <button className="button button-maroon" type="submit">Create Product</button>
              </form>
              <div className="orders-list" style={{ maxHeight: 'none' }}>
                {products.map(p => (
                  <div className="order-card" key={p._id}>
                    <div className="order-head">
                      <div>
                        <b>{p.name}</b>
                        <small>{p.category} · {p.type} · Stock: {p.stock} · {money(p.price)}</small>
                      </div>
                      {p.active ? (
                        <button type="button" className="text-link" onClick={() => archiveProduct(p._id)}>Archive</button>
                      ) : (
                        <span className="order-badge">Archived</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'coupons' && (
            <div className="admin-split">
              <form className="admin-form-card" onSubmit={createCoupon}>
                <h3><Plus size={16} /> New Coupon</h3>
                <input name="code" placeholder="Code (e.g. DIWALI15)" required minLength={2} />
                <input name="description" placeholder="Description" />
                <select name="type" defaultValue="percent">
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
                <input name="value" type="number" placeholder="Value (e.g. 15 or 500)" required min={1} />
                <input name="minOrder" type="number" placeholder="Min order (₹)" defaultValue={0} min={0} />
                <input name="maxDiscount" type="number" placeholder="Max discount (optional)" min={1} />
                <button className="button button-maroon" type="submit">Create Coupon</button>
              </form>
              <div className="orders-list" style={{ maxHeight: 'none' }}>
                {coupons.map(c => (
                  <div className="order-card" key={c._id}>
                    <div className="order-head">
                      <div>
                        <b>{c.code}</b>
                        <small>{c.type === 'percent' ? `${c.value}% off` : `${money(c.value)} off`} · Min: {money(c.minOrder)} · Used: {c.usedCount}</small>
                      </div>
                      <span className="order-badge">{c.active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'abandoned' && (
            <div className="orders-list" style={{ maxHeight: 'none' }}>
              {abandoned.length === 0 && <div className="orders-empty">No abandoned carts older than 1 hour.</div>}
              {abandoned.map(u => (
                <div className="order-card" key={u._id}>
                  <div className="order-head">
                    <div>
                      <b>{u.name} ({u.email})</b>
                      <small>Updated: {new Date(u.cartUpdatedAt).toLocaleString('en-IN')}</small>
                    </div>
                    <span className="order-badge">{u.cart?.length || 0} items</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
