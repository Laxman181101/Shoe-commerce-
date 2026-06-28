const express = require('express');
const returnController = require('./return.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Returns
 *   description: Order Return management API
 */

// All return routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/returns/request/{orderId}:
 *   post:
 *     summary: Request a return for a delivered order
 *     tags: [Returns]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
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
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Return requested successfully
 */
router.post('/request/:orderId', returnController.requestReturn);

// --- Admin & Delivery Agent Routes Below ---

/**
 * @swagger
 * /api/returns:
 *   get:
 *     summary: Get all return requests (Admin & Delivery Agent)
 *     tags: [Returns]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all return requests
 */
router.get('/', authorizeRole('SUPER_ADMIN', 'ADMIN', 'DELIVERY_AGENT'), returnController.getAllReturns);

/**
 * @swagger
 * /api/returns/{id}/status:
 *   patch:
 *     summary: Update return request status (Admin & Delivery Agent)
 *     tags: [Returns]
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
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [REQUESTED, APPROVED, REJECTED, COMPLETED]
 *     responses:
 *       200:
 *         description: Return status updated
 */
router.patch('/:id/status', authorizeRole('SUPER_ADMIN', 'ADMIN', 'DELIVERY_AGENT'), returnController.updateReturnStatus);

module.exports = router;
