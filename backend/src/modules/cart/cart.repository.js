const prisma = require('../../config/db');

const getCartByUserId = async (userId) => {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: { brand: true }
          }
        },
        orderBy: { id: 'asc' }
      }
    }
  });
};

const createCart = async (userId) => {
  return prisma.cart.create({
    data: { userId },
    include: { items: true }
  });
};

const getProductById = async (productId) => {
  return prisma.product.findUnique({ where: { id: productId } });
};

const getCartItemByCartAndProduct = async (cartId, productId) => {
  return prisma.cartItem.findUnique({
    where: {
      cartId_productId: { cartId, productId }
    }
  });
};

const getCartItemById = async (cartItemId) => {
  return prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true, product: true }
  });
};

const updateCartItemQuantity = async (cartItemId, quantity) => {
  return prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity }
  });
};

const createCartItem = async (cartId, productId, quantity) => {
  return prisma.cartItem.create({
    data: {
      cartId,
      productId,
      quantity
    }
  });
};

const deleteCartItem = async (cartItemId) => {
  return prisma.cartItem.delete({
    where: { id: cartItemId }
  });
};

const clearCartItems = async (cartId) => {
  return prisma.cartItem.deleteMany({
    where: { cartId }
  });
};

module.exports = {
  getCartByUserId,
  createCart,
  getProductById,
  getCartItemByCartAndProduct,
  getCartItemById,
  updateCartItemQuantity,
  createCartItem,
  deleteCartItem,
  clearCartItems
};
