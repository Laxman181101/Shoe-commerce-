const shippingService = require('./shipping.service');

class ShippingController {
  async checkPincode(req, res, next) {
    try {
      const { pincode } = req.params;
      const result = await shippingService.checkPincode(pincode);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async calculateRate(req, res, next) {
    try {
      const result = await shippingService.calculateRate(req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markAsShipped(req, res, next) {
    try {
      const { id } = req.params;
      const result = await shippingService.markAsShipped(id);
      res.status(200).json({ success: true, data: result, message: 'Order marked as shipped' });
    } catch (error) {
      next(error);
    }
  }

  async markAsDelivered(req, res, next) {
    try {
      const { id } = req.params;
      const result = await shippingService.markAsDelivered(id);
      res.status(200).json({ success: true, data: result, message: 'Order marked as delivered' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ShippingController();
