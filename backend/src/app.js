const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse incoming JSON requests

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const productTypeRoutes = require('./modules/product-types/productType.routes');
const productRoutes = require('./modules/products/product.routes');
const variantRoutes = require('./modules/variants/variant.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');
const brandRoutes = require('./modules/brands/brand.routes');
const orderRoutes = require('./modules/orders/order.routes');
const returnRoutes = require('./modules/returns/return.routes');
const cartRoutes = require('./modules/cart/cart.routes');
const wishlistRoutes = require('./modules/wishlist/wishlist.routes');
const shippingRoutes = require('./modules/shipping/shipping.routes');
const reviewRoutes = require('./modules/reviews/review.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const bannerRoutes = require('./modules/banners/banner.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');
const addressRoutes = require('./modules/addresses/address.routes');
const paymentRoutes = require('./modules/payments/payment.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const setupSwagger = require('./config/swagger');

// Setup Swagger UI
setupSwagger(app);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/product-types', productTypeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/variants', variantRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Basic health check route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Shoe Commerce API!' });
});

module.exports = app;