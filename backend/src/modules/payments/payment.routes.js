const express = require('express');
const router = express.Router();
const paymentController = require('./payment.controller');
const authMiddleware = require('../../middleware/auth.middleware');

router.use(authMiddleware.authenticate);

router.post('/create-order', paymentController.createOrderPayment);
router.post('/verify', paymentController.verifyPayment);
router.get('/:orderId', paymentController.getPayment);

module.exports = router;
