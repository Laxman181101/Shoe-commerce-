const prisma = require('../../config/db');
const notificationService = require('../notifications/notification.service');

const createOrder = async (userId, address, items) => {
  // 1. Calculate total and prepare order items
  let total = 0;
  const orderItemsData = [];

  for (const item of items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product) throw new Error(`Product with ID ${item.productId} not found`);
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for product ${product.name}`);
    }

    const price = product.price * item.quantity;
    total += price;

    orderItemsData.push({
      productId: product.id,
      quantity: item.quantity,
      price: product.price, // store price per item at time of purchase
    });
  }

  // 2. Create the order and update product stock in a transaction
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        total,
        address,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: { include: { product: true } },
      },
    });

    // Reduce stock
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return order;
  });

  // Send Notification after successful creation
  await notificationService.createNotification({
    userId,
    title: 'Order Placed Successfully! 🎉',
    message: `Your order #${result.id} has been placed successfully and is being processed.`
  });

  return result;
};

const getMyOrders = async (userId) => {
  return prisma.order.findMany({
    where: { userId },
    include: { items: { include: { product: true } }, returnReq: true },
    orderBy: { createdAt: 'desc' },
  });
};

const getAllOrders = async () => {
  return prisma.order.findMany({
    include: { 
      user: { select: { name: true, email: true } },
      items: { include: { product: true } },
      returnReq: true
    },
    orderBy: { createdAt: 'desc' },
  });
};

const updateOrderStatus = async (orderId, status) => {
  const order = await prisma.order.findUnique({ 
    where: { id: orderId },
    include: { items: true }
  });
  
  if (!order) throw new Error('Order not found');

  // If order is being cancelled, restore the stock
  if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Update order status
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status },
      });

      // Restore stock for all items
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return updated;
    });

    await notificationService.createNotification({
      userId: order.userId,
      title: 'Order Cancelled ❌',
      message: `Your order #${order.id} has been cancelled.`
    });

    return updatedOrder;
  }

  // Otherwise just update status
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  // Send notification about status update
  const statusMessages = {
    'SHIPPED': 'Your order has been shipped and is on its way! 🚚',
    'DELIVERED': 'Your order has been delivered successfully! Enjoy your new kicks. 👟',
    'PENDING': 'Your order is currently pending.'
  };

  if (statusMessages[status]) {
    await notificationService.createNotification({
      userId: order.userId,
      title: `Order Update: ${status}`,
      message: statusMessages[status]
    });
  }

  return updatedOrder;
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
