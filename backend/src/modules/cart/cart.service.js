const cartRepo = require('./cart.repository');

const getCart = async (userId) => {
  let cart = await cartRepo.getCartByUserId(userId);

  if (!cart) {
    cart = await cartRepo.createCart(userId);
  }

  return cart;
};

const addToCart = async (userId, productId, quantity) => {
  // Ensure product exists and has stock
  const product = await cartRepo.getProductById(productId);
  if (!product) throw new Error('Product not found');
  if (product.stock < quantity) throw new Error(`Only ${product.stock} items left in stock`);

  // Get or create cart
  let cart = await cartRepo.getCartByUserId(userId);
  if (!cart) {
    cart = await cartRepo.createCart(userId);
  }

  // Check if item already in cart
  const existingItem = await cartRepo.getCartItemByCartAndProduct(cart.id, productId);

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;
    if (product.stock < newQuantity) throw new Error(`Cannot add. Only ${product.stock} items left in stock`);
    
    await cartRepo.updateCartItemQuantity(existingItem.id, newQuantity);
  } else {
    await cartRepo.createCartItem(cart.id, productId, quantity);
  }

  return getCart(userId);
};

const updateCartItem = async (userId, cartItemId, quantity) => {
  const cartItem = await cartRepo.getCartItemById(cartItemId);

  if (!cartItem) throw new Error('Item not found in cart');
  if (cartItem.cart.userId !== userId) throw new Error('Unauthorized');
  
  if (cartItem.product.stock < quantity) {
    throw new Error(`Cannot update to ${quantity}. Only ${cartItem.product.stock} items left in stock`);
  }

  await cartRepo.updateCartItemQuantity(cartItemId, quantity);

  return getCart(userId);
};

const removeCartItem = async (userId, cartItemId) => {
  const cartItem = await cartRepo.getCartItemById(cartItemId);

  if (!cartItem) throw new Error('Item not found in cart');
  if (cartItem.cart.userId !== userId) throw new Error('Unauthorized');

  await cartRepo.deleteCartItem(cartItemId);

  return getCart(userId);
};

const clearCart = async (userId) => {
  const cart = await cartRepo.getCartByUserId(userId);
  if (cart) {
    await cartRepo.clearCartItems(cart.id);
  }
  return { success: true };
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
