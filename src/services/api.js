const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function api(path, { token, body, ...options } = {}) {
  const response = await fetch(`${API}${path}`, { ...options, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

export async function openRazorpayCheckout(options) {
  if (!window.Razorpay) await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load secure checkout. Please try again.'));
    document.body.appendChild(script);
  });
  return new window.Razorpay(options);
}
