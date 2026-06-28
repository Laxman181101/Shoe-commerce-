const prisma = require('../../config/db');

const createBanner = async (data) => {
  return await prisma.banner.create({ data });
};

const getBanners = async (filter = {}) => {
  return await prisma.banner.findMany({ where: filter, orderBy: { createdAt: 'desc' } });
};

const getBannerById = async (id) => {
  return await prisma.banner.findUnique({ where: { id } });
};

const updateBanner = async (id, data) => {
  return await prisma.banner.update({
    where: { id },
    data
  });
};

const deleteBanner = async (id) => {
  return await prisma.banner.delete({ where: { id } });
};

module.exports = {
  createBanner,
  getBanners,
  getBannerById,
  updateBanner,
  deleteBanner
};
