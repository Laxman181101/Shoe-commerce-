const express = require('express');
const productTypeController = require('./productType.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: ProductTypes
 *   description: Advanced Product Type / Category management
 */

// Public routes
router.get('/', productTypeController.getAllTypes);
router.get('/:id', productTypeController.getTypeById);

// Admin-only routes
router.use(authenticate);
router.use(authorizeRole('SUPER_ADMIN'));

router.post('/', productTypeController.createType);
router.patch('/:id', productTypeController.updateType);
router.delete('/:id', productTypeController.deleteType);

// Advanced Route: Auto-seed predefined types (Original, Copy, etc)
router.post('/seed', productTypeController.seedTypes);

module.exports = router;
