const { z } = require('zod');

const addToWishlistSchema = z.object({
  productId: z.number().int().positive({ message: 'Valid productId is required' }),
});

module.exports = {
  addToWishlistSchema,
};
