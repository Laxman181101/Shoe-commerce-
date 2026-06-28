const express = require('express');
const brandController = require('./brand.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Brands
 *   description: Shoe Brands management API
 */

/**
 * @swagger
 * /api/brands:
 *   get:
 *     summary: Get all brands (Public)
 *     tags: [Brands]
 *     responses:
 *       200:
 *         description: List of all brands
 */
router.get('/', brandController.getAllBrands);

/**
 * @swagger
 * /api/brands/{id}:
 *   get:
 *     summary: Get a brand by ID (Public)
 *     tags: [Brands]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Brand details
 */
router.get('/:id', brandController.getBrandById);

// Protected routes (Only SUPER_ADMIN and ADMIN can modify brands)
router.use(authenticate);
router.use(authorizeRole('SUPER_ADMIN', 'ADMIN'));

/**
 * @swagger
 * /api/brands:
 *   post:
 *     summary: Create a new brand (Admin Only)
 *     tags: [Brands]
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
 *               logoUrl:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Brand created successfully
 */
router.post('/', brandController.createBrand);

/**
 * @swagger
 * /api/brands/{id}:
 *   put:
 *     summary: Update a brand (Admin Only)
 *     tags: [Brands]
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
 *               logoUrl:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Brand updated successfully
 */
router.put('/:id', brandController.updateBrand);

/**
 * @swagger
 * /api/brands/{id}:
 *   delete:
 *     summary: Delete a brand (Admin Only)
 *     tags: [Brands]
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
 *         description: Brand deleted successfully
 */
router.delete('/:id', brandController.deleteBrand);

module.exports = router;
