// POST { razorpay_order_id, razorpay_payment_id, razorpay_signature } from Razorpay Checkout's handler
// → { ok: true, order_number }
import { verifyPaymentSignature } from '../_shared/checkout.ts';
import { cors, db, env, json, markPaid } from '../_shared/http.ts';

Deno.serve(async (req) => {
  const h = cors(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, h);

  let b: Record<string, string>;
  try { b = await req.json(); } catch { return json({ error: 'Invalid request' }, 400, h); }
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = b ?? {};
  if (!oid || !pid || !sig || !(await verifyPaymentSignature(oid, pid, sig, env('RAZORPAY_KEY_SECRET')))) {
    return json({ error: 'Payment could not be verified' }, 400, h);
  }

  try {
    const number = await markPaid(oid, pid);
    if (number) return json({ ok: true, order_number: number }, 200, h);
    // already marked paid (e.g. by the webhook first)
    const { data } = await db().from('orders').select('number,status').eq('razorpay_order_id', oid).single();
    if (data?.status === 'paid') return json({ ok: true, order_number: data.number }, 200, h);
    return json({ error: 'Order not found' }, 404, h);
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not confirm order, we will email you once payment is confirmed' }, 500, h);
  }
});
