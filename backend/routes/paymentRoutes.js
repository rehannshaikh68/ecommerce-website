import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createRazorpayOrder, getPaymentStatus, verifyRazorpayPayment } from '../controllers/paymentController.js';

const router = Router();
router.get('/status', getPaymentStatus);
router.post('/razorpay/order', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);
export default router;
