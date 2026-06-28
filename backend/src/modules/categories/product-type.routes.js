const express = require('express');
const productTypeController = require('./product-type.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: ProductTypes
 *   description: Product Type (Category) management API
 */

/**
 * @swagger
 * /api/product-types:
 *   get:
 *     summary: Get all product types
 *     tags: [ProductTypes]
 *     responses:
 *       200:
 *         description: List of product types
 */
router.get('/', productTypeController.getAllProductTypes);

/**
 * @swagger
 * /api/product-types/{id}:
 *   get:
 *     summary: Get product type by ID
 *     tags: [ProductTypes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product type details
 */
router.get('/:id', productTypeController.getProductTypeById);

// Super Admin routes
router.use(authenticate, authorizeRole('SUPER_ADMIN'));

/**
 * @swagger
 * /api/product-types:
 *   post:
 *     summary: Create a new product type
 *     tags: [ProductTypes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       201:
 *         description: Product type created successfully
 */
router.post('/', productTypeController.createProductType);

/**
 * @swagger
 * /api/product-types/{id}:
 *   put:
 *     summary: Update a product type
 *     tags: [ProductTypes]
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
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product type updated successfully
 */
router.put('/:id', productTypeController.updateProductType);

/**
 * @swagger
 * /api/product-types/{id}:
 *   delete:
 *     summary: Delete a product type
 *     tags: [ProductTypes]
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
 *         description: Product type deleted successfully
 */
router.delete('/:id', productTypeController.deleteProductType);

module.exports = router;
