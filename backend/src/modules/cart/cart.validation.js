const { z } = require('zod');

const addToCartSchema = z.object({
  productId: z.number().int().positive({ message: 'Valid productId is required' }),
  quantity: z.number().int().positive({ message: 'Quantity must be at least 1' }).default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive({ message: 'Quantity must be at least 1' }),
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
};
