// Pure checkout logic shared by the Edge Functions. No I/O here, so it is tested with `node --test`.

export type Product = { id: string; name: string; price: number; sizes: string[]; active: boolean };
export type CartItem = { id: string; size: string; qty: number };
export type Line = { product_id: string; name: string; size: string; qty: number; price: number };

const MAX_LINES = 20;

// Re-prices the bag from the database. The browser's prices are never used.
export function priceCart(items: unknown, products: Product[]): { lines: Line[]; totalPaise: number } {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Your bag is empty');
  if (items.length > MAX_LINES) throw new Error('Too many items in one order');
  const byId = new Map(products.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const lines: Line[] = items.map((raw) => {
    const it = raw as CartItem;
    const p = byId.get(String(it?.id));
    if (!p || !p.active) throw new Error('An item in your bag is no longer available');
    if (!p.sizes.includes(String(it.size))) throw new Error(`Size ${it.size} is not available for ${p.name}`);
    if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 10) throw new Error('Quantity must be between 1 and 10');
    const key = p.id + '|' + it.size;
    if (seen.has(key)) throw new Error('Duplicate item in bag');
    seen.add(key);
    return { product_id: p.id, name: p.name, size: String(it.size), qty: it.qty, price: p.price };
  });
  return { lines, totalPaise: lines.reduce((s, l) => s + l.price * l.qty, 0) * 100 };
}

export type Customer = { name: string; phone: string; email: string; address: string; city: string; state: string; pincode: string };
export type Gift = { wrap: boolean; hidePrices: boolean; message: string | null };

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function validateCustomer(c: unknown): Customer {
  const o = (c ?? {}) as Record<string, unknown>;
  const out = {
    name: str(o.name, 100), phone: str(o.phone, 20).replace(/[\s-]/g, '').replace(/^(\+91|0)/, ''),
    email: str(o.email, 200).toLowerCase(), address: str(o.address, 400), city: str(o.city, 80),
    state: str(o.state, 80), pincode: str(o.pincode, 6),
  };
  if (out.name.length < 2) throw new Error('Please enter your name');
  if (!/^[6-9]\d{9}$/.test(out.phone)) throw new Error('Please enter a 10-digit Indian mobile number');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) throw new Error('Please enter a valid email');
  if (out.address.length < 5) throw new Error('Please enter your delivery address');
  if (!out.city || !out.state) throw new Error('Please enter city and state');
  if (!/^[1-9]\d{5}$/.test(out.pincode)) throw new Error('Please enter a 6-digit pincode');
  return out;
}

export function validateGift(g: unknown): Gift {
  const o = (g ?? {}) as Record<string, unknown>;
  return { wrap: o.wrap === true, hidePrices: o.hidePrices === true, message: str(o.message, 300) || null };
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Checkout callback: signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export async function verifyPaymentSignature(orderId: string, paymentId: string, signature: string, secret: string) {
  return safeEqual(await hmacHex(secret, `${orderId}|${paymentId}`), signature);
}

// Webhook: X-Razorpay-Signature = HMAC_SHA256(raw body, webhook secret)
export async function verifyWebhookSignature(rawBody: string, signature: string, secret: string) {
  return safeEqual(await hmacHex(secret, rawBody), signature);
}
