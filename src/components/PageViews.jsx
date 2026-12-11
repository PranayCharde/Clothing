import React, { useEffect, useState } from 'react';
import { ArrowRight, FileText, Package, RotateCcw, Truck } from 'lucide-react';
import { api } from '../services/api.js';
import { computeGstBreakdown, money } from '../services/features.js';

const STEPS = ['paid', 'processing', 'shipped', 'delivered'];

const POLICY_DOCS = {
  shipping: {
    label: 'Shipping & Cancellation',
    eyebrow: 'DISPATCH & DELIVERY',
    title: 'Shipping & Cancellation Policy',
    sections: [
      { h: 'Pan-India Delivery', p: 'Orders are dispatched within 24–48 business hours. Metro cities receive orders in 2–4 business days; other serviceable pincodes in 3–6 business days.' },
      { h: 'Shipping Charges', p: 'Complimentary shipping on all orders above ₹5,000. A flat ₹150 delivery fee applies to orders below ₹5,000.' },
      { h: 'Cash on Delivery (COD)', p: 'COD is available on serviceable pincodes across India. Remote pincodes may require prepaid checkout via UPI or cards.' },
      { h: 'Order Cancellation', p: 'Orders can be cancelled prior to dispatch by contacting us on WhatsApp or email with your order number.' },
    ],
  },
  returns: {
    label: 'Returns & Refunds',
    eyebrow: 'HASSLE-FREE CARE',
    title: 'Returns & Refund Policy',
    sections: [
      { h: '7-Day Return & Exchange', p: 'Unused, unwashed sarees and jewellery with original tags and packaging may be returned or exchanged within 7 days of delivery.' },
      { h: 'How to Request', p: 'Open "My Orders" and select Return on any delivered order, or reach out via WhatsApp with your order number.' },
      { h: 'Refund Timeline', p: 'Prepaid orders are refunded to the original payment method within 5–7 business days after quality inspection. COD refunds are processed via UPI/bank transfer.' },
    ],
  },
  privacy: {
    label: 'Privacy Policy',
    eyebrow: 'YOUR TRUST',
    title: 'Privacy Policy',
    sections: [
      { h: 'Information We Collect', p: 'We collect only the contact, shipping, and order details needed to fulfill your purchase and keep you updated on delivery.' },
      { h: 'Payment Security', p: 'Online payments are processed securely through Razorpay (PCI-DSS compliant). Mahalaxmi never stores your card or UPI PIN details.' },
      { h: 'Data Control', p: 'You may request updates or deletion of your account data anytime by writing to hello@mahalaxmi.example.' },
    ],
  },
  terms: {
    label: 'Terms of Service',
    eyebrow: 'STORE GUIDELINES',
    title: 'Terms of Service',
    sections: [
      { h: 'Pricing & GST', p: 'All listed prices are in Indian Rupees (₹ INR) and are inclusive of applicable GST. A GST tax invoice is generated for every order.' },
      { h: 'Handloom Variations', p: 'Because many of our sarees and jewellery pieces are handwoven or hand-finished, subtle variations in weave or tone are a hallmark of authenticity.' },
    ],
  },
  care: {
    label: 'Care Guide & FAQs',
    eyebrow: 'KEEP IT FOREVER',
    title: 'Saree & Jewellery Care Guide',
    sections: [
      { h: 'Silk & Banarasi Sarees', p: 'Dry clean only. Store folded in a breathable muslin cloth away from direct sunlight and moisture, refolding every few months.' },
      { h: 'Imitation Jewellery Care', p: 'Store in airtight pouches away from perfumes, hairspray, and water. Wipe gently with a soft dry cloth after wearing.' },
    ],
  },
};

export function OrdersPage({ session, onRequireAuth, notify, onShop }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [returningId, setReturningId] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!session?.token) return;
    setLoading(true);
    api('/api/orders/mine', { token: session.token })
      .then(data => setOrders(data.orders || []))
      .catch(err => notify(err.message))
      .finally(() => setLoading(false));
  }, [session?.token]);

  const openInvoice = async order => {
    try {
      const data = await api(`/api/orders/${order._id}/invoice`, { token: session.token });
      setInvoice(data);
    } catch {
      const gst = order.gst || computeGstBreakdown(order.total);
      setInvoice({
        invoiceNumber: `INV-${order.orderNumber || order._id.slice(-6).toUpperCase()}`,
        orderNumber: order.orderNumber || order._id,
        date: order.createdAt,
        seller: { name: 'Mahalaxmi Atelier Pvt. Ltd.', gstin: '27AABCM1234F1Z5' },
        buyer: order.address,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount || 0,
        shipping: order.shipping,
        gst,
        total: order.total,
      });
    }
  };

  const submitReturn = async orderId => {
    if (reason.trim().length < 5) return notify('Please enter a short reason for return.');
    try {
      const { order } = await api(`/api/orders/${orderId}/return`, {
        method: 'POST',
        token: session.token,
        body: { reason: reason.trim() },
      });
      setOrders(prev => prev.map(o => (o._id === orderId ? order : o)));
      setReturningId(null);
      setReason('');
      notify('Return request submitted.');
    } catch (err) {
      notify(err.message);
    }
  };

  return (
    <section className="page-container section-pad">
      <div className="page-hero-banner">
        <div className="eyebrow"><span /> ORDER TRACKING &amp; GST INVOICES</div>
        <h1>Your <span className="grad-text">Orders</span></h1>
        <p>Track deliveries, print GST tax invoices, or request a 7-day return or exchange.</p>
      </div>

      {!session ? (
        <div className="page-empty-card">
          <h3>Sign in to view your orders</h3>
          <p>Access live shipment tracking, downloadable GST invoices, and return requests.</p>
          <button type="button" className="button button-maroon" onClick={onRequireAuth}>
            Sign in / Register <ArrowRight size={15} />
          </button>
        </div>
      ) : loading ? (
        <div className="orders-empty">Loading your orders…</div>
      ) : orders.length === 0 ? (
        <div className="page-empty-card">
          <h3>No orders placed yet</h3>
          <p>Explore our handloom sarees and 22K gold-tone imitation jewellery to place your first order.</p>
          <button type="button" className="button button-maroon" onClick={onShop}>
            Explore the collection <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(o => {
            const stepIdx = STEPS.indexOf(o.status);
            return (
              <div className="order-card" key={o._id}>
                <div className="order-head">
                  <div>
                    <b>{o.orderNumber || `Order #${o._id.slice(-6).toUpperCase()}`}</b>
                    <small>{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</small>
                  </div>
                  <span className={`order-badge status-${o.status}`}>{o.status.replace('_', ' ')}</span>
                </div>
                <div className="order-items-mini">
                  {o.items.map((it, idx) => <span key={idx}>{it.name} × {it.quantity}</span>)}
                </div>
                {stepIdx >= 0 && (
                  <div className="order-stepper">
                    {STEPS.map((st, idx) => (
                      <div key={st} className={`step ${idx <= stepIdx ? 'done' : ''}`}><i /><span>{st}</span></div>
                    ))}
                  </div>
                )}
                {o.tracking?.trackingId && (
                  <div className="order-tracking">
                    <Truck size={14} />
                    <span>{o.tracking.carrier}: <b>{o.tracking.trackingId}</b></span>
                    {o.tracking.url && <a href={o.tracking.url} target="_blank" rel="noreferrer">Track</a>}
                  </div>
                )}
                <div className="order-foot">
                  <strong>Total: {money(o.total)}</strong>
                  <div className="order-actions">
                    <button type="button" className="text-link" onClick={() => openInvoice(o)}><FileText size={13} /> GST Invoice</button>
                    {o.status === 'delivered' && !o.returnRequest?.requested && (
                      <button type="button" className="text-link" onClick={() => setReturningId(o._id)}><RotateCcw size={13} /> Return</button>
                    )}
                    {o.returnRequest?.requested && <span className="return-pill"><Package size={12} /> Return: {o.returnRequest.status}</span>}
                  </div>
                </div>
                {returningId === o._id && (
                  <div className="return-box">
                    <input placeholder="Reason for return or exchange" value={reason} onChange={e => setReason(e.target.value)} />
                    <button type="button" className="button button-dark" onClick={() => submitReturn(o._id)}>Submit</button>
                    <button type="button" className="continue" onClick={() => setReturningId(null)}>Cancel</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {invoice && (
        <div className="invoice-box">
          <div className="invoice-head">
            <div><div className="eyebrow">TAX INVOICE (GST)</div><h3>{invoice.invoiceNumber}</h3></div>
            <button type="button" className="button button-outline" onClick={() => window.print()}>Print</button>
          </div>
          <p><b>Seller:</b> {invoice.seller.name} · GSTIN: {invoice.seller.gstin}</p>
          <p><b>Ship to:</b> {invoice.buyer?.fullName}, {invoice.buyer?.line1}, {invoice.buyer?.city} {invoice.buyer?.postalCode}</p>
          <div className="invoice-totals">
            <span>Subtotal: {money(invoice.subtotal)}</span>
            {invoice.discount > 0 && <span>Discount: -{money(invoice.discount)}</span>}
            <span>Shipping: {invoice.shipping === 0 ? 'Complimentary' : money(invoice.shipping)}</span>
            <span>Taxable Value: {money(invoice.gst?.taxableAmount)}</span>
            <span>GST ({invoice.gst?.rate || 5}% incl.): {money(invoice.gst?.amount)}</span>
            <strong>Grand Total: {money(invoice.total)}</strong>
          </div>
          <button type="button" className="continue" onClick={() => setInvoice(null)}>Close invoice</button>
        </div>
      )}
    </section>
  );
}

export function PoliciesPage({ initialTab = 'shipping' }) {
  const [active, setActive] = useState(initialTab);
  useEffect(() => {
    if (initialTab && POLICY_DOCS[initialTab]) setActive(initialTab);
  }, [initialTab]);
  const doc = POLICY_DOCS[active] || POLICY_DOCS.shipping;

  return (
    <section className="page-container section-pad">
      <div className="page-hero-banner">
        <div className="eyebrow"><span /> {doc.eyebrow}</div>
        <h1>{doc.title}</h1>
      </div>
      <div className="rail-chips" style={{ justifyContent: 'flex-start' }}>
        {Object.entries(POLICY_DOCS).map(([key, val]) => (
          <button key={key} type="button" className={active === key ? 'active' : ''} onClick={() => setActive(key)}>
            {val.label}
          </button>
        ))}
      </div>
      <div className="policy-page-grid">
        {doc.sections.map((s, i) => (
          <div className="policy-page-card" key={i}>
            <h3>{s.h}</h3>
            <p>{s.p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
