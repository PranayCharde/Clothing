import { api } from './api.js';

export const money = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const METRO_PREFIXES = new Set(['11', '40', '56', '60', '70', '50', '38', '41']);

export async function checkPincode(rawCode) {
  const pincode = String(rawCode || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    throw new Error('Please enter a valid 6-digit Indian pincode.');
  }
  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/serviceability/${pincode}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Pincode not serviceable.');
    return data;
  } catch (err) {
    if (err.message && err.message.includes('not serviceable')) throw err;
    const prefix2 = pincode.slice(0, 2);
    const isRemote = (pincode[0] === '7' && !METRO_PREFIXES.has(prefix2)) || prefix2 === '19';
    const isMetro = METRO_PREFIXES.has(prefix2);
    const estimatedDays = isMetro ? '2–4 business days' : isRemote ? '5–8 business days' : '3–6 business days';
    return {
      serviceable: true,
      codAvailable: !isRemote,
      estimatedDays,
      zone: isMetro ? 'Metro Express' : isRemote ? 'Remote' : 'Pan-India',
      message: `Delivery in ${estimatedDays}${!isRemote ? ' · Cash on Delivery available' : ' · Prepaid only for this pincode'}.`,
    };
  }
}

const SAMPLE_COUPONS = {
  WELCOME10: { type: 'percent', value: 10, minOrder: 1500, maxDiscount: 1500 },
  FESTIVE500: { type: 'flat', value: 500, minOrder: 4000 },
};

export async function validateCoupon(rawCode, subtotal, catalogMode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) throw new Error('Enter a coupon code.');
  if (catalogMode === 'live') {
    return api('/api/coupons/validate', { method: 'POST', body: { code, subtotal } });
  }
  const rule = SAMPLE_COUPONS[code];
  if (!rule) throw new Error('Try WELCOME10 or FESTIVE500 in preview mode.');
  if (subtotal < rule.minOrder) {
    throw new Error(`Minimum order of ${money(rule.minOrder)} required for ${code}.`);
  }
  let discount = rule.type === 'percent' ? Math.round((subtotal * rule.value) / 100) : rule.value;
  if (rule.maxDiscount) discount = Math.min(discount, rule.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { valid: true, code, discount, message: `${code} applied — you save ${money(discount)}` };
}

export function buildWhatsAppUrl(text) {
  const number = import.meta.env.VITE_WHATSAPP_NUMBER || '919820000000';
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function computeGstBreakdown(total, rate = 5) {
  const taxableAmount = Number((total / (1 + rate / 100)).toFixed(2));
  const amount = Number((total - taxableAmount).toFixed(2));
  return { rate, taxableAmount, amount };
}
