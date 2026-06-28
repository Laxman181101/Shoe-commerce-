const express = require('express');
const analyticsController = require('./analytics.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Admin dashboard analytics API
 */

// Super Admin only routes
router.use(authenticate, authorizeRole('SUPER_ADMIN'));

/**
 * @swagger
 * /api/analytics/dashboard:
 *   get:
 *     summary: Get dashboard statistics (Admin only)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 */
router.get('/dashboard', analyticsController.getDashboardStats);

module.exports = router;
