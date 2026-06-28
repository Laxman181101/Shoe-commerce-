const prisma = require('../../config/db');

const getProductReviews = async (productId) => {
  return prisma.review.findMany({
    where: { productId },
    include: {
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

const addReview = async (userId, productId, rating, comment) => {
  // Check if product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error('Product not found');

  // Verify that the user has actually ordered and received this product
  // A proper e-commerce check:
  const orderItem = await prisma.orderItem.findFirst({
    where: {
      productId: productId,
      order: {
        userId: userId,
        status: 'DELIVERED'
      }
    }
  });

  if (!orderItem) {
    throw new Error('You can only review products that have been delivered to you.');
  }

  // Check if user already reviewed
  const existingReview = await prisma.review.findUnique({
    where: {
      userId_productId: { userId, productId }
    }
  });

  if (existingReview) {
    throw new Error('You have already reviewed this product. You can update your existing review.');
  }

  return prisma.review.create({
    data: {
      userId,
      productId,
      rating,
      comment
    }
  });
};

const updateReview = async (userId, productId, rating, comment) => {
  const existingReview = await prisma.review.findUnique({
    where: {
      userId_productId: { userId, productId }
    }
  });

  if (!existingReview) {
    throw new Error('Review not found.');
  }

  return prisma.review.update({
    where: { id: existingReview.id },
    data: { rating, comment }
  });
};

const deleteReview = async (userId, productId) => {
  const existingReview = await prisma.review.findUnique({
    where: {
      userId_productId: { userId, productId }
    }
  });

  if (!existingReview) {
    throw new Error('Review not found.');
  }

  return prisma.review.delete({
    where: { id: existingReview.id }
  });
};

const adminDeleteReview = async (reviewId) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new Error('Review not found.');
  return prisma.review.delete({ where: { id: reviewId } });
};

module.exports = {
  getProductReviews,
  addReview,
  updateReview,
  deleteReview,
  adminDeleteReview,
};
