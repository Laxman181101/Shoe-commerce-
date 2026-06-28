const { z } = require('zod');

const createAddressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(1, 'Zip code is required'),
  country: z.string().optional(),
  isDefault: z.boolean().optional()
});

const updateAddressSchema = z.object({
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
  isDefault: z.boolean().optional()
});

module.exports = {
  createAddressSchema,
  updateAddressSchema
};
