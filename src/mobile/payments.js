import { Checkout } from 'capacitor-razorpay';
import { isNativeApp } from './storage.js';

function parseNativeRazorpayError(err) {
  if (!err) return { cancelled: false, message: 'Payment did not complete.' };
  const raw = typeof err === 'string'
    ? err
    : (err.message || err.description || JSON.stringify(err));
  try {
    const parsed = JSON.parse(raw);
    const code = Number(parsed?.code ?? err?.code);
    const desc = parsed?.description || parsed?.error?.description || parsed?.message || '';
    const cancelled = code === 0 || code === 2 || /cancel/i.test(desc);
    return { cancelled, message: desc || (cancelled ? 'Payment was cancelled.' : 'Payment failed.') };
  } catch {
    const text = String(raw || '');
    const cancelled = /cancel|dismiss|back/i.test(text);
    return { cancelled, message: text || (cancelled ? 'Payment was cancelled.' : 'Payment failed.') };
  }
}

export function supportsNativeRazorpay() {
  return isNativeApp() && typeof Checkout?.open === 'function';
}

export async function openNativeRazorpayCheckout({
  key,
  amountPaise,
  currency = 'INR',
  name = 'GlamGo Luxury Beauty',
  description = 'GlamGo Payment',
  orderId,
  prefill = {},
  themeColor = '#1E1C1A',
}) {
  const options = {
    key: String(key || ''),
    amount: String(Math.round(Number(amountPaise || 0))),
    currency: String(currency || 'INR'),
    name,
    description,
    order_id: String(orderId || ''),
    prefill: {
      name: prefill.name || '',
      email: prefill.email || '',
      contact: prefill.contact || '',
    },
    theme: { color: themeColor },
    retry: { enabled: true, max_count: 2 },
  };

  try {
    const res = await Checkout.open(options);
    const payload = typeof res?.response === 'string'
      ? JSON.parse(res.response)
      : (res?.response || res);

    if (!payload?.razorpay_payment_id || !payload?.razorpay_signature) {
      throw new Error('Incomplete payment confirmation returned by gateway.');
    }
    return {
      razorpay_order_id: payload.razorpay_order_id || options.order_id,
      razorpay_payment_id: payload.razorpay_payment_id,
      razorpay_signature: payload.razorpay_signature,
    };
  } catch (err) {
    const info = parseNativeRazorpayError(err);
    const wrapped = new Error(info.message);
    wrapped.cancelled = info.cancelled;
    throw wrapped;
  }
}
