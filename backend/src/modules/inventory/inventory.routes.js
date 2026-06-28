const express = require('express');
const inventoryController = require('./inventory.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

// All inventory routes are for Super Admin and Admin only
router.use(authenticate, authorizeRole('SUPER_ADMIN', 'ADMIN'));

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Stock management API
 */

/**
 * @swagger
 * /api/inventory/low-stock:
 *   get:
 *     summary: Get low stock alerts
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *         description: Stock threshold (default 10)
 *     responses:
 *       200:
 *         description: Low stock products and variants
 */
router.get('/low-stock', inventoryController.getLowStockAlerts);

/**
 * @swagger
 * /api/inventory/products/{productId}:
 *   patch:
 *     summary: Update product stock
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stock
 *             properties:
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Product stock updated
 */
router.patch('/products/:productId', inventoryController.updateProductStock);

/**
 * @swagger
 * /api/inventory/variants/{variantId}:
 *   patch:
 *     summary: Update variant stock
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: variantId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stock
 *             properties:
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Variant stock updated
 */
router.patch('/variants/:variantId', inventoryController.updateVariantStock);

module.exports = router;
