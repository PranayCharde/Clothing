import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

const POLICIES = {
  shipping: {
    eyebrow: 'DISPATCH & DELIVERY',
    title: 'Shipping & Cancellation',
    sections: [
      { h: 'Pan-India Delivery', p: 'Orders are dispatched within 24–48 business hours. Metro cities receive orders in 2–4 business days; other serviceable pincodes in 3–6 business days.' },
      { h: 'Shipping Charges', p: 'Complimentary shipping on all orders above ₹5,000. A flat ₹150 delivery fee applies to orders below ₹5,000.' },
      { h: 'Cash on Delivery (COD)', p: 'COD is available on serviceable pincodes across India. Remote pincodes may require prepaid checkout via UPI or cards.' },
      { h: 'Order Cancellation', p: 'Orders can be cancelled prior to dispatch by contacting us on WhatsApp or email with your order number.' },
    ],
  },
  returns: {
    eyebrow: 'HASSLE-FREE CARE',
    title: 'Returns & Refunds',
    sections: [
      { h: '7-Day Return & Exchange', p: 'Unused, unwashed sarees and jewellery with original tags and packaging may be returned or exchanged within 7 days of delivery.' },
      { h: 'How to Request', p: 'Open "My Orders" in your account and select Return on any delivered order, or reach out via WhatsApp with your order number.' },
      { h: 'Refund Timeline', p: 'Prepaid orders are refunded to the original payment method within 5–7 business days after quality inspection. COD refunds are processed via UPI/bank transfer.' },
    ],
  },
  privacy: {
    eyebrow: 'YOUR TRUST',
    title: 'Privacy Policy',
    sections: [
      { h: 'Information We Collect', p: 'We collect only the contact, shipping, and order details needed to fulfill your purchase and keep you updated on delivery.' },
      { h: 'Payment Security', p: 'Online payments are processed securely through Razorpay (PCI-DSS compliant). Mahalaxmi never stores your card or UPI PIN details.' },
      { h: 'Data Control', p: 'You may request updates or deletion of your account data anytime by writing to hello@mahalaxmi.example.' },
    ],
  },
  terms: {
    eyebrow: 'STORE GUIDELINES',
    title: 'Terms of Service',
    sections: [
      { h: 'Pricing & GST', p: 'All listed prices are in Indian Rupees (₹ INR) and are inclusive of applicable GST. A GST tax invoice is generated for every order.' },
      { h: 'Handloom Variations', p: 'Because many of our sarees and jewellery pieces are handwoven or hand-finished, subtle variations in weave or tone are a hallmark of authenticity.' },
    ],
  },
  care: {
    eyebrow: 'KEEP IT FOREVER',
    title: 'Care Guide & FAQs',
    sections: [
      { h: 'Silk & Banarasi Sarees', p: 'Dry clean only. Store folded in a breathable muslin cloth away from direct sunlight and moisture, refolding every few months.' },
      { h: 'Jewellery Care', p: 'Store in airtight pouches away from perfumes, hairspray, and water. Wipe gently with a soft dry cloth after wearing.' },
    ],
  },
};

export default function PolicyDialog({ policyKey, onClose }) {
  const doc = policyKey ? POLICIES[policyKey] : null;
  return (
    <AnimatePresence>
      {doc && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <div className="modal-center-wrap">
          <motion.section role="dialog" aria-modal="true" aria-label={doc.title} className="form-dialog policy-dialog" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            <button className="dialog-close icon-btn" onClick={onClose} aria-label="Close"><X /></button>
            <div className="eyebrow">{doc.eyebrow}</div>
            <h2>{doc.title}.</h2>
            <div className="policy-sections">
              {doc.sections.map((s, i) => (
                <div key={i} className="policy-item">
                  <h4>{s.h}</h4>
                  <p>{s.p}</p>
                </div>
              ))}
            </div>
          </motion.section>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
