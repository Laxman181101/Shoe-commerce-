const { z } = require('zod');

const addReviewSchema = z.object({
  productId: z.number().int().positive({ message: 'Valid productId is required' }),
  rating: z.number().int().min(1).max(5, { message: 'Rating must be between 1 and 5' }),
  comment: z.string().max(500, { message: 'Comment cannot exceed 500 characters' }).optional(),
});

module.exports = {
  addReviewSchema,
};
