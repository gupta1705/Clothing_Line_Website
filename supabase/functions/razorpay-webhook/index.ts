// Razorpay → POST (events: payment.captured, order.paid, payment.failed).
// Backup for when the customer closes the tab before verify-payment runs.
import { verifyWebhookSignature } from '../_shared/checkout.ts';
import { db, env, markPaid } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const raw = await req.text();
  if (!(await verifyWebhookSignature(raw, req.headers.get('x-razorpay-signature') ?? '', env('RAZORPAY_WEBHOOK_SECRET')))) {
    return new Response('Bad signature', { status: 400 });
  }

  const evt = JSON.parse(raw);
  const pay = evt.payload?.payment?.entity;
  const oid: string | undefined = pay?.order_id ?? evt.payload?.order?.entity?.id;
  if (!oid || !pay) return new Response('ignored', { status: 200 });

  try {
    if (evt.event === 'payment.captured' || evt.event === 'order.paid') {
      const { data: order } = await db().from('orders').select('amount_paise').eq('razorpay_order_id', oid).single();
      if (!order) return new Response('unknown order', { status: 200 });
      if (pay.amount !== order.amount_paise) {
        console.error('amount mismatch', oid, pay.amount, order.amount_paise);  // needs a human; do not mark paid
        return new Response('amount mismatch', { status: 200 });
      }
      await markPaid(oid, pay.id);
    } else if (evt.event === 'payment.failed') {
      await db().from('orders').update({ status: 'failed' }).eq('razorpay_order_id', oid).eq('status', 'pending');
    }
  } catch (e) {
    console.error(e);
    return new Response('error', { status: 500 });  // Razorpay retries on non-2xx
  }
  return new Response('ok', { status: 200 });
});
