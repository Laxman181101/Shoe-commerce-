const shippingRepository = require('./shipping.repository');
const { calculateRateSchema } = require('./shipping.validation');


class ShippingService {
  async checkPincode(pincode) {
    // Dummy logic: assume pincodes starting with '0' or '9' are not deliverable
    if (!/^[1-8][0-9]{5}$/.test(pincode)) {
      return { deliverable: false, message: 'Delivery not available for this pincode.' };
    }
    return { deliverable: true, message: 'Delivery is available!' };
  }

  async calculateRate(data) {
    const validatedData = calculateRateSchema.parse(data);
    
    // Free shipping for orders above 5000 Rs
    if (validatedData.cartTotal >= 5000) {
      return { rate: 0, currency: 'INR', message: 'Eligible for Free Shipping' };
    }

    // Flat rate logic: 100 Rs for first item, 50 Rs for each additional item
    let rate = 100 + (validatedData.totalItems - 1) * 50;
    
    return { rate, currency: 'INR', message: 'Standard shipping rate applied' };
  }

  async markAsShipped(orderId) {
    const order = await shippingRepository.getOrderById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }
    
    // In real app, we would add tracking number, carrier info, etc.
    return await shippingRepository.updateOrderStatus(orderId, 'SHIPPED');
  }

  async markAsDelivered(orderId) {
    const order = await shippingRepository.getOrderById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }
    
    return await shippingRepository.updateOrderStatus(orderId, 'DELIVERED');
  }
}

module.exports = new ShippingService();
