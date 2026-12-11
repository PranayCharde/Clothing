import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Package, RotateCcw, Truck, X } from 'lucide-react';
import { api } from '../services/api.js';
import { computeGstBreakdown, money } from '../services/features.js';

const STEPS = ['paid', 'processing', 'shipped', 'delivered'];

export default function OrdersDialog({ open, session, onClose, notify }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [returningId, setReturningId] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!open || !session?.token) return;
    setLoading(true);
    api('/api/orders/mine', { token: session.token })
      .then(data => setOrders(data.orders || []))
      .catch(err => notify(err.message))
      .finally(() => setLoading(false));
  }, [open, session?.token]);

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
        seller: { name: 'Mahalaxmi Atelier Pvt. Ltd.', gstin: '27AABCM1234F1Z5', address: '14 Heritage Lane, Kala Ghoda, Mumbai 400001' },
        buyer: order.address,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount || 0,
        shipping: order.shipping,
        gst,
        total: order.total,
        paymentMethod: order.paymentMethod || 'razorpay',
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
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <div className="modal-center-wrap">
          <motion.section role="dialog" aria-modal="true" aria-label="My Orders" className="form-dialog orders-dialog" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            <button className="dialog-close icon-btn" onClick={onClose} aria-label="Close"><X /></button>
            <div className="eyebrow">ORDER TRACKING &amp; INVOICES</div>
            <h2>Your orders.</h2>
            <p>Track deliveries, download GST invoices, or request a return.</p>

            {loading && <div className="orders-empty">Loading your orders…</div>}
            {!loading && orders.length === 0 && <div className="orders-empty">You haven’t placed an order yet.</div>}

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
                      {o.items.map((it, idx) => (
                        <span key={idx}>{it.name} × {it.quantity}</span>
                      ))}
                    </div>

                    {stepIdx >= 0 && (
                      <div className="order-stepper" aria-label="Delivery progress">
                        {STEPS.map((st, idx) => (
                          <div key={st} className={`step ${idx <= stepIdx ? 'done' : ''}`}>
                            <i />
                            <span>{st}</span>
                          </div>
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
                        <button type="button" className="text-link" onClick={() => openInvoice(o)}>
                          <FileText size={13} /> GST Invoice
                        </button>
                        {o.status === 'delivered' && !o.returnRequest?.requested && (
                          <button type="button" className="text-link" onClick={() => setReturningId(o._id)}>
                            <RotateCcw size={13} /> Return
                          </button>
                        )}
                        {o.returnRequest?.requested && (
                          <span className="return-pill"><Package size={12} /> Return: {o.returnRequest.status}</span>
                        )}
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

            {invoice && (
              <div className="invoice-box">
                <div className="invoice-head">
                  <div>
                    <div className="eyebrow">TAX INVOICE (GST)</div>
                    <h3>{invoice.invoiceNumber}</h3>
                  </div>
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
          </motion.section>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
