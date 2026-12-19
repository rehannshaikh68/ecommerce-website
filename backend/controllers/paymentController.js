import crypto from 'node:crypto';
import Order from '../models/Order.js';

// Razorpay in test mode. Both keys must be set in the environment, otherwise
// the online option stays hidden in the checkout and these routes return 503.
const keyId = () => process.env.RAZORPAY_KEY_ID || '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || '';
export const onlinePaymentEnabled = () => Boolean(keyId() && keySecret());

export function getPaymentStatus(req, res) {
  res.json({ onlineEnabled: onlinePaymentEnabled() });
}

export async function createRazorpayOrder(req, res) {
  if (!onlinePaymentEnabled()) return res.status(503).json({ message: 'Online payment is not set up.' });
  const order = await Order.findById(req.body?.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (String(order.user) !== String(req.user._id)) return res.status(403).json({ message: 'This order does not belong to you.' });
  if (order.paymentStatus === 'Paid') return res.status(400).json({ message: 'This order is already paid.' });

  const amount = Math.round(Number(order.totalAmount) * 100);
  const auth = Buffer.from(`${keyId()}:${keySecret()}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount, currency: 'INR', receipt: String(order._id), notes: { orderId: String(order._id) } })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return res.status(502).json({ message: data?.error?.description || 'Could not start the payment. Try Cash on Delivery.' });
  }
  res.json({ keyId: keyId(), amount: data.amount, currency: data.currency || 'INR', razorpayOrderId: data.id });
}

export async function verifyRazorpayPayment(req, res) {
  if (!onlinePaymentEnabled()) return res.status(503).json({ message: 'Online payment is not set up.' });
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Missing payment details.' });
  }
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (String(order.user) !== String(req.user._id)) return res.status(403).json({ message: 'This order does not belong to you.' });

  const expected = crypto.createHmac('sha256', keySecret()).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  const given = String(razorpay_signature);
  const valid = expected.length === given.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(given));
  if (!valid) {
    order.paymentStatus = 'Failed';
    await order.save();
    return res.status(400).json({ message: 'Payment could not be verified.' });
  }
  order.paymentStatus = 'Paid';
  order.paymentReference = String(razorpay_payment_id);
  await order.save();
  res.json({ order });
}
