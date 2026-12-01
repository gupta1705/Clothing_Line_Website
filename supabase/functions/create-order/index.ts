// POST { items: [{id, size, qty}], customer: {...}, gift: {...} }
// → { key, razorpay_order_id, amount, currency, order_number, prefill }
import { priceCart, validateCustomer, validateGift, type Product } from '../_shared/checkout.ts';
import { cors, db, env, json } from '../_shared/http.ts';

Deno.serve(async (req) => {
  const h = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, h);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Invalid request' }, 400, h); }

  const sb = db();
  let lines, totalPaise, customer, gift;
  try {
    customer = validateCustomer(body.customer);
    gift = validateGift(body.gift);
    const ids = Array.isArray(body.items) ? body.items.map((i) => String((i as { id?: unknown })?.id)) : [];
    const { data: products, error } = await sb.from('products').select('id,name,price,sizes,active').in('id', ids);
    if (error) throw error;
    ({ lines, totalPaise } = priceCart(body.items, products as Product[]));
  } catch (e) {
    return json({ error: (e as Error).message }, 400, h);
  }

  const { data: order, error: oErr } = await sb.from('orders').insert({
    amount_paise: totalPaise, ...customer,
    gift_wrap: gift.wrap, gift_hide_prices: gift.hidePrices, gift_message: gift.message,
  }).select('id,number').single();
  if (oErr) { console.error(oErr); return json({ error: 'Could not create order' }, 500, h); }

  const { error: iErr } = await sb.from('order_items').insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (iErr) { console.error(iErr); return json({ error: 'Could not create order' }, 500, h); }

  const keyId = env('RAZORPAY_KEY_ID');
  const rp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(`${keyId}:${env('RAZORPAY_KEY_SECRET')}`) },
    body: JSON.stringify({ amount: totalPaise, currency: 'INR', receipt: order.number, notes: { order_number: order.number } }),
  });
  const rpo = await rp.json();
  if (!rp.ok) {
    console.error('razorpay', rp.status, rpo);
    await sb.from('orders').update({ status: 'cancelled' }).eq('id', order.id);
    return json({ error: 'Payment service unavailable, please try again' }, 502, h);
  }
  await sb.from('orders').update({ razorpay_order_id: rpo.id }).eq('id', order.id);

  return json({
    key: keyId, razorpay_order_id: rpo.id, amount: totalPaise, currency: 'INR', order_number: order.number,
    prefill: { name: customer.name, email: customer.email, contact: customer.phone },
  }, 200, h);
});
