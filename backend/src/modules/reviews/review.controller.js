const reviewService = require('./review.service');
const { addReviewSchema } = require('./review.validation');

const getProductReviews = async (req, res) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    const reviews = await reviewService.getProductReviews(productId);
    res.json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addReview = async (req, res) => {
  try {
    const validatedData = addReviewSchema.parse(req.body);
    const review = await reviewService.addReview(
      req.user.id, 
      validatedData.productId, 
      validatedData.rating, 
      validatedData.comment
    );
    res.status(201).json({ success: true, data: review, message: 'Review added successfully' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const validatedData = addReviewSchema.parse(req.body); // can reuse same schema
    const review = await reviewService.updateReview(
      req.user.id, 
      validatedData.productId, 
      validatedData.rating, 
      validatedData.comment
    );
    res.status(200).json({ success: true, data: review, message: 'Review updated successfully' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    await reviewService.deleteReview(req.user.id, productId);
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const adminDeleteReview = async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    await reviewService.adminDeleteReview(reviewId);
    res.status(200).json({ success: true, message: 'Review deleted by admin successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProductReviews,
  addReview,
  updateReview,
  deleteReview,
  adminDeleteReview,
};
