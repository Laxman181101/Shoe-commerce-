const { z } = require('zod');

const createBannerSchema = z.object({
  title: z.string().optional(),
  imageUrl: z.string().url('Invalid image URL'),
  linkUrl: z.string().optional(),
  isActive: z.boolean().optional()
});

const updateBannerSchema = z.object({
  title: z.string().optional(),
  imageUrl: z.string().url('Invalid image URL').optional(),
  linkUrl: z.string().optional(),
  isActive: z.boolean().optional()
});

module.exports = {
  createBannerSchema,
  updateBannerSchema
};
