const bannerService = require('./banner.service');
const { createBannerSchema, updateBannerSchema } = require('./banner.validation');

const createBanner = async (req, res) => {
  try {
    const validatedData = createBannerSchema.parse(req.body);
    const banner = await bannerService.createBanner(validatedData);
    res.status(201).json({ success: true, message: 'Banner created', data: banner });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const getBanners = async (req, res) => {
  try {
    const activeOnly = req.query.active === 'true';
    const banners = await bannerService.getBanners(activeOnly);
    res.status(200).json({ success: true, data: banners });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBannerById = async (req, res) => {
  try {
    const banner = await bannerService.getBannerById(parseInt(req.params.id));
    res.status(200).json({ success: true, data: banner });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const updateBanner = async (req, res) => {
  try {
    const validatedData = updateBannerSchema.parse(req.body);
    const banner = await bannerService.updateBanner(parseInt(req.params.id), validatedData);
    res.status(200).json({ success: true, message: 'Banner updated', data: banner });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteBanner = async (req, res) => {
  try {
    await bannerService.deleteBanner(parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'Banner deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBanner,
  getBanners,
  getBannerById,
  updateBanner,
  deleteBanner
};
