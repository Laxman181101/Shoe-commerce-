const paymentService = require('./payment.service');
const { createOrderSchema, verifyPaymentSchema } = require('./payment.validation');

const createOrderPayment = async (req, res) => {
  try {
    const { orderId, method } = createOrderSchema.parse(req.body);
    const userId = req.user.userId;

    const result = await paymentService.createOrderPayment(orderId, method, userId);

    res.status(200).json({
      success: true,
      message: 'Payment order created successfully',
      data: result
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = verifyPaymentSchema.parse(req.body);
    const userId = req.user.userId;

    const payment = await paymentService.verifyPayment(
      orderId, 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature, 
      userId
    );

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: payment
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const getPayment = async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId, 10);
    if (isNaN(orderId)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID' });
    }
    const userId = req.user.userId;

    const payment = await paymentService.getPaymentByOrderId(orderId, userId);

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrderPayment,
  verifyPayment,
  getPayment
};
