const { z } = require('zod');

const createProductTypeSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long').max(100),
  description: z.string().max(500).optional(),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal(''))
});

const updateProductTypeSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  imageUrl: z.string().url().optional().or(z.literal(''))
});

module.exports = {
  createProductTypeSchema,
  updateProductTypeSchema
};
