const bannerRepository = require('./banner.repository');

const createBanner = async (data) => {
  return await bannerRepository.createBanner(data);
};

const getBanners = async (activeOnly = false) => {
  const filter = activeOnly ? { isActive: true } : {};
  return await bannerRepository.getBanners(filter);
};

const getBannerById = async (id) => {
  const banner = await bannerRepository.getBannerById(id);
  if (!banner) throw new Error('Banner not found');
  return banner;
};

const updateBanner = async (id, data) => {
  await getBannerById(id); // Ensure exists
  return await bannerRepository.updateBanner(id, data);
};

const deleteBanner = async (id) => {
  await getBannerById(id); // Ensure exists
  return await bannerRepository.deleteBanner(id);
};

module.exports = {
  createBanner,
  getBanners,
  getBannerById,
  updateBanner,
  deleteBanner
};
