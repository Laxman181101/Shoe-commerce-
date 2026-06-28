const { z } = require('zod');

const requestReturnSchema = z.object({
  reason: z.string().min(5, { message: 'Reason for return must be at least 5 characters long' }),
});

const updateReturnStatusSchema = z.object({
  status: z.enum(['REQUESTED', 'APPROVED', 'REJECTED', 'COMPLETED']),
});

module.exports = {
  requestReturnSchema,
  updateReturnStatusSchema,
};
