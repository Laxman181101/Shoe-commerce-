const prisma = require('../../config/db');

const requestReturn = async (userId, orderId, reason) => {
  // 1. Verify order belongs to user and is DELIVERED
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('You do not have permission to return this order');
  if (order.status !== 'DELIVERED') throw new Error('Only DELIVERED orders can be returned');

  // 2. Check if a return already exists
  const existingReturn = await prisma.return.findUnique({ where: { orderId } });
  if (existingReturn) throw new Error('A return request already exists for this order');

  // 3. Create Return
  return prisma.return.create({
    data: {
      orderId,
      reason,
      status: 'REQUESTED'
    }
  });
};

const getAllReturns = async () => {
  return prisma.return.findMany({
    include: {
      order: {
        include: {
          user: { select: { name: true, email: true } },
          items: { include: { product: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
};

const updateReturnStatus = async (returnId, status) => {
  const returnReq = await prisma.return.findUnique({ 
    where: { id: returnId },
    include: { order: { include: { items: true } } }
  });
  
  if (!returnReq) throw new Error('Return request not found');

  return prisma.$transaction(async (tx) => {
    const updatedReturn = await tx.return.update({
      where: { id: returnId },
      data: { status }
    });

    // If return is COMPLETED, restore the stock of products!
    if (status === 'COMPLETED' && returnReq.status !== 'COMPLETED') {
      for (const item of returnReq.order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } }
        });
      }
      
      // Also mark the original order as CANCELLED or a custom status like RETURNED
      // Assuming we just keep the return log and leave order as DELIVERED or update it
      // Let's update order status to CANCELLED to indicate refund
      await tx.order.update({
        where: { id: returnReq.orderId },
        data: { status: 'CANCELLED' }
      });
    }

    return updatedReturn;
  });
};

module.exports = {
  requestReturn,
  getAllReturns,
  updateReturnStatus,
};
