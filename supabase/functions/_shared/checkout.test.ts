// Run: node --test supabase/functions/_shared/checkout.test.ts   (Node 23.6+; also runs under Deno)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { priceCart, validateCustomer, validateGift, verifyPaymentSignature, verifyWebhookSignature } from './checkout.ts';

const P = [
  { id: 'kurta', name: 'Kurta', price: 1999, sizes: ['M', 'L'], active: true },
  { id: 'old', name: 'Old', price: 999, sizes: ['M'], active: false },
];

test('prices from the database, ignoring browser prices', () => {
  const r = priceCart([{ id: 'kurta', size: 'M', qty: 2, price: 1 }], P);
  assert.equal(r.totalPaise, 1999 * 2 * 100);
  assert.equal(r.lines[0].price, 1999);
});

test('rejects bad carts', () => {
  assert.throws(() => priceCart([], P), /empty/);
  assert.throws(() => priceCart('x', P), /empty/);
  assert.throws(() => priceCart([{ id: 'nope', size: 'M', qty: 1 }], P), /no longer available/);
  assert.throws(() => priceCart([{ id: 'old', size: 'M', qty: 1 }], P), /no longer available/);
  assert.throws(() => priceCart([{ id: 'kurta', size: 'XS', qty: 1 }], P), /Size XS/);
  for (const qty of [0, -1, 11, 1.5, '2']) assert.throws(() => priceCart([{ id: 'kurta', size: 'M', qty }], P), /Quantity/);
  assert.throws(() => priceCart([{ id: 'kurta', size: 'M', qty: 1 }, { id: 'kurta', size: 'M', qty: 1 }], P), /Duplicate/);
});

const good = { name: 'Brij Bhushan', phone: '+91 98765-43210', email: 'A@B.in', address: 'Panchayat Office', city: 'Phulera', state: 'UP', pincode: '221001' };

test('validates and normalises the customer', () => {
  const c = validateCustomer(good);
  assert.equal(c.phone, '9876543210');
  assert.equal(c.email, 'a@b.in');
  assert.throws(() => validateCustomer({ ...good, phone: '12345' }), /mobile/);
  assert.throws(() => validateCustomer({ ...good, pincode: '012345' }), /pincode/);
  assert.throws(() => validateCustomer({ ...good, email: 'nope' }), /email/);
  assert.throws(() => validateCustomer(null), /name/);
});

test('gift options are strict booleans and message is capped', () => {
  assert.deepEqual(validateGift({ wrap: 'yes', hidePrices: true, message: ' Hi ' }), { wrap: false, hidePrices: true, message: 'Hi' });
  assert.equal(validateGift({ message: 'x'.repeat(500) }).message.length, 300);
  assert.equal(validateGift(undefined).message, null);
});

test('payment and webhook signatures match Razorpay\'s HMAC scheme', async () => {
  const sig = createHmac('sha256', 'sec').update('order_1|pay_1').digest('hex');
  assert.equal(await verifyPaymentSignature('order_1', 'pay_1', sig, 'sec'), true);
  assert.equal(await verifyPaymentSignature('order_1', 'pay_2', sig, 'sec'), false);
  assert.equal(await verifyPaymentSignature('order_1', 'pay_1', sig, 'other'), false);
  const body = '{"event":"payment.captured"}';
  const wsig = createHmac('sha256', 'wh').update(body).digest('hex');
  assert.equal(await verifyWebhookSignature(body, wsig, 'wh'), true);
  assert.equal(await verifyWebhookSignature(body + ' ', wsig, 'wh'), false);
  assert.equal(await verifyWebhookSignature(body, '', 'wh'), false);
});
