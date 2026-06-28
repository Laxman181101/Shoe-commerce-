const prisma = require('../../config/db');

const getWishlist = async (userId) => {
  let wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: { brand: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!wishlist) {
    wishlist = await prisma.wishlist.create({
      data: { userId },
      include: { items: true }
    });
  }

  return wishlist;
};

const addToWishlist = async (userId, productId) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error('Product not found');

  let wishlist = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wishlist) {
    wishlist = await prisma.wishlist.create({ data: { userId } });
  }

  const existingItem = await prisma.wishlistItem.findUnique({
    where: {
      wishlistId_productId: { wishlistId: wishlist.id, productId }
    }
  });

  if (existingItem) {
    throw new Error('Product is already in your wishlist');
  }

  await prisma.wishlistItem.create({
    data: {
      wishlistId: wishlist.id,
      productId
    }
  });

  return getWishlist(userId);
};

const removeFromWishlist = async (userId, productId) => {
  const wishlist = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wishlist) throw new Error('Wishlist not found');

  const item = await prisma.wishlistItem.findUnique({
    where: {
      wishlistId_productId: { wishlistId: wishlist.id, productId }
    }
  });

  if (!item) throw new Error('Product not found in wishlist');

  await prisma.wishlistItem.delete({
    where: { id: item.id }
  });

  return getWishlist(userId);
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
