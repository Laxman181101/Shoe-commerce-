const { z } = require('zod');

const createNotificationSchema = z.object({
  userId: z.number().int('userId must be an integer'),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required')
});

module.exports = {
  createNotificationSchema
};
