const { z } = require('zod');

const createOrderSchema = z.object({
  orderId: z.number().int().positive({ message: 'Valid Order ID is required' }),
  method: z.enum(['COD', 'ONLINE']),
});

const verifyPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpay_payment_id: z.string(),
  razorpay_order_id: z.string(),
  razorpay_signature: z.string(),
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
};
