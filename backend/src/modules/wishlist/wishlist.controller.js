const wishlistService = require('./wishlist.service');
const { addToWishlistSchema } = require('./wishlist.validation');

const getWishlist = async (req, res) => {
  try {
    const wishlist = await wishlistService.getWishlist(req.user.id);
    res.json({ success: true, data: wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const validatedData = addToWishlistSchema.parse(req.body);
    const wishlist = await wishlistService.addToWishlist(req.user.id, validatedData.productId);
    res.status(200).json({ success: true, data: wishlist, message: 'Item added to wishlist' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    const wishlist = await wishlistService.removeFromWishlist(req.user.id, productId);
    res.status(200).json({ success: true, data: wishlist, message: 'Item removed from wishlist' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
