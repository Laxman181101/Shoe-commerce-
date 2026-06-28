const orderService = require('./order.service');
const { createOrderSchema, updateOrderStatusSchema } = require('./order.validation');

const createOrder = async (req, res) => {
  try {
    const { address, items } = createOrderSchema.parse(req.body);
    const userId = req.user.id; // From auth middleware
    
    const order = await orderService.createOrder(userId, address, items);
    res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await orderService.getMyOrders(userId);
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders();
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = updateOrderStatusSchema.parse(req.body);
    const orderId = parseInt(req.params.id);
    
    const order = await orderService.updateOrderStatus(orderId, status);
    res.status(200).json({ success: true, message: 'Order status updated', data: order });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
