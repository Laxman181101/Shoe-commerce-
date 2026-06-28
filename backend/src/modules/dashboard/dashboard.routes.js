const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const { authenticate, authorizeRole } = require('../../middleware/auth.middleware');

// GET /api/dashboard/summary - Only Super Admin can access
router.get('/summary', authenticate, authorizeRole('SUPER_ADMIN'), dashboardController.getSummary);

module.exports = router;
