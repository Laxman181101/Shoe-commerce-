const dashboardRepository = require('./dashboard.repository');

const getDashboardSummary = async () => {
  return await dashboardRepository.getDashboardStats();
};

module.exports = {
  getDashboardSummary
};
