const express = require('express');
const variantController = require('./variant.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Variants
 *   description: Product Variants management API
 */

/**
 * @swagger
 * /api/variants/{id}:
 *   get:
 *     summary: Get a variant by ID
 *     tags: [Variants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Variant details
 */
router.get('/:id', variantController.getVariantById);

// Super Admin only routes
router.use(authenticate, authorizeRole('SUPER_ADMIN'));

/**
 * @swagger
 * /api/variants:
 *   post:
 *     summary: Create a product variant
 *     tags: [Variants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: integer
 *               color:
 *                 type: string
 *               size:
 *                 type: integer
 *               stock:
 *                 type: integer
 *               sku:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Variant created
 */
router.post('/', variantController.createVariant);

/**
 * @swagger
 * /api/variants/{id}:
 *   put:
 *     summary: Update a variant
 *     tags: [Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               color:
 *                 type: string
 *               size:
 *                 type: integer
 *               stock:
 *                 type: integer
 *               sku:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Variant updated
 */
router.put('/:id', variantController.updateVariant);

/**
 * @swagger
 * /api/variants/{id}:
 *   delete:
 *     summary: Delete a variant
 *     tags: [Variants]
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
 *         description: Variant deleted
 */
router.delete('/:id', variantController.deleteVariant);

module.exports = router;
