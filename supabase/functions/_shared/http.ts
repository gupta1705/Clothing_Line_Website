import { createClient } from 'npm:@supabase/supabase-js@2';

// Service-role client: bypasses RLS, so it must only ever run server-side.
export const db = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

export const env = (k: string) => {
  const v = Deno.env.get(k);
  if (!v) throw new Error(`Missing secret ${k}`);
  return v;
};

// ALLOWED_ORIGINS: comma-separated, e.g. "https://gupta1705.github.io,http://localhost:5173"
export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  const ok = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim()).includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info',
    Vary: 'Origin',
  };
}

export const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

// Marks a pending order paid. Idempotent: a second call (verify + webhook) changes nothing.
export async function markPaid(razorpayOrderId: string, paymentId: string) {
  const { data, error } = await db().from('orders')
    .update({ status: 'paid', razorpay_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq('razorpay_order_id', razorpayOrderId).in('status', ['pending', 'failed'])
    .select('number');
  if (error) throw error;
  return data?.[0]?.number as string | undefined;
}
