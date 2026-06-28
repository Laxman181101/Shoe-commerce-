const express = require('express');
const shippingController = require('./shipping.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Shipping
 *   description: Shipping and delivery management API
 */

// Pincode and Rate calculation routes (can be accessed by authenticated users)
router.get('/check-pincode/:pincode', authenticate, shippingController.checkPincode);
router.post('/calculate-rate', authenticate, shippingController.calculateRate);

/**
 * @swagger
 * /api/shipping/{id}/shipped:
 *   patch:
 *     summary: Update order status to shipped (Admin & Delivery Agent)
 *     tags: [Shipping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order marked as shipped
 */
router.patch('/:id/shipped', authenticate, authorizeRole('SUPER_ADMIN', 'DELIVERY_AGENT'), shippingController.markAsShipped);

/**
 * @swagger
 * /api/shipping/{id}/delivered:
 *   patch:
 *     summary: Update order status to delivered (Admin & Delivery Agent)
 *     tags: [Shipping]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order marked as delivered
 */
router.patch('/:id/delivered', authenticate, authorizeRole('SUPER_ADMIN', 'DELIVERY_AGENT'), shippingController.markAsDelivered);

module.exports = router;
