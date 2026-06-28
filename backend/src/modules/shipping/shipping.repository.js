const prisma = require('../../config/db');

class ShippingRepository {
  async updateOrderStatus(orderId, status) {
    return prisma.order.update({
      where: { id: parseInt(orderId) },
      data: { status }
    });
  }

  async getOrderById(orderId) {
    return prisma.order.findUnique({
      where: { id: parseInt(orderId) },
      include: {
        items: true
      }
    });
  }
}

module.exports = new ShippingRepository();
