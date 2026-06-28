const cartService = require('./cart.service');
const { addToCartSchema, updateCartItemSchema } = require('./cart.validation');

const getCart = async (req, res) => {
  try {
    const cart = await cartService.getCart(req.user.id);
    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const validatedData = addToCartSchema.parse(req.body);
    const cart = await cartService.addToCart(req.user.id, validatedData.productId, validatedData.quantity);
    res.status(200).json({ success: true, data: cart, message: 'Item added to cart' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const validatedData = updateCartItemSchema.parse(req.body);
    const cartItemId = parseInt(req.params.id, 10);
    const cart = await cartService.updateCartItem(req.user.id, cartItemId, validatedData.quantity);
    res.status(200).json({ success: true, data: cart, message: 'Cart item updated' });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cartItemId = parseInt(req.params.id, 10);
    const cart = await cartService.removeCartItem(req.user.id, cartItemId);
    res.status(200).json({ success: true, data: cart, message: 'Item removed from cart' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    await cartService.clearCart(req.user.id);
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
