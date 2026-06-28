const Razorpay = require('razorpay');
const crypto = require('crypto');
const paymentRepo = require('./payment.repository');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret'
});

const createOrderPayment = async (orderId, method, userId) => {
  const order = await paymentRepo.getOrderById(orderId);
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('Unauthorized');
  
  // If payment already exists for this order
  if (order.payment) {
    if (order.payment.status === 'SUCCESS') {
      throw new Error('Order is already paid');
    }
  }

  if (method === 'COD') {
    let paymentRecord;
    if (order.payment) {
      paymentRecord = await paymentRepo.updatePaymentRecord(order.payment.id, {
        method: 'COD',
        status: 'PENDING',
        amount: order.total
      });
    } else {
      paymentRecord = await paymentRepo.createPaymentRecord({
        orderId: order.id,
        method: 'COD',
        amount: order.total,
        status: 'PENDING'
      });
    }
    return { payment: paymentRecord, type: 'COD' };
  }

  if (method === 'ONLINE') {
    // Convert to paisa (multiply by 100)
    const options = {
      amount: Math.round(order.total * 100),
      currency: "INR",
      receipt: `receipt_order_${order.id}`
    };

    const rzpOrder = await razorpay.orders.create(options);

    let paymentRecord;
    if (order.payment) {
      paymentRecord = await paymentRepo.updatePaymentRecord(order.payment.id, {
        method: 'ONLINE',
        razorpayOrderId: rzpOrder.id,
        status: 'PENDING',
        amount: order.total
      });
    } else {
      paymentRecord = await paymentRepo.createPaymentRecord({
        orderId: order.id,
        method: 'ONLINE',
        razorpayOrderId: rzpOrder.id,
        amount: order.total,
        status: 'PENDING'
      });
    }

    return { 
      payment: paymentRecord, 
      type: 'ONLINE', 
      razorpayOrderId: rzpOrder.id, 
      amount: options.amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummy_key'
    };
  }

  throw new Error('Invalid payment method');
};

const verifyPayment = async (orderId, rzpPaymentId, rzpOrderId, rzpSignature, userId) => {
  const order = await paymentRepo.getOrderById(orderId);
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('Unauthorized');

  const secret = process.env.RAZORPAY_KEY_SECRET || 'dummy_secret';

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rzpOrderId + "|" + rzpPaymentId)
    .digest('hex');

  if (expectedSignature !== rzpSignature) {
    throw new Error('Invalid payment signature');
  }

  // Payment verified
  const payment = await paymentRepo.updatePaymentRecord(order.payment.id, {
    razorpayPaymentId: rzpPaymentId,
    status: 'SUCCESS'
  });

  return payment;
};

const getPaymentByOrderId = async (orderId, userId) => {
  const order = await paymentRepo.getOrderById(orderId);
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('Unauthorized');

  return paymentRepo.getPaymentByOrderId(orderId);
};

module.exports = {
  createOrderPayment,
  verifyPayment,
  getPaymentByOrderId
};
