const prisma = require('../../config/db');

const getDashboardStats = async () => {
  // 1. Total Revenue (Only from DELIVERED orders)
  const deliveredOrders = await prisma.order.findMany({
    where: { status: 'DELIVERED' },
    select: { total: true }
  });
  const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0);

  // 2. Total Orders count
  const totalOrders = await prisma.order.count();

  // 3. Total Customers (Users with role USER)
  const totalCustomers = await prisma.user.count({
    where: { role: 'USER' }
  });

  // 4. Total Products
  const totalProducts = await prisma.product.count();

  // 5. Recent Orders
  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true, email: true } } }
  });

  // 6. Orders by Status (for pie chart)
  const ordersByStatus = await prisma.order.groupBy({
    by: ['status'],
    _count: { id: true }
  });
  
  const statusDistribution = ordersByStatus.map(status => ({
    status: status.status,
    count: status._count.id
  }));

  // 7. Last 7 Days Revenue (for bar/line chart)
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);
  
  const recentDeliveredOrders = await prisma.order.findMany({
    where: {
      status: 'DELIVERED',
      createdAt: { gte: last7Days }
    },
    select: { createdAt: true, total: true }
  });

  // Group by date (YYYY-MM-DD)
  const revenueByDate = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    revenueByDate[dateStr] = 0;
  }

  recentDeliveredOrders.forEach(order => {
    const dateStr = order.createdAt.toISOString().split('T')[0];
    if (revenueByDate[dateStr] !== undefined) {
      revenueByDate[dateStr] += order.total;
    }
  });

  const salesTrend = Object.keys(revenueByDate).map(date => ({
    date,
    revenue: revenueByDate[date]
  }));

  return {
    overview: {
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts
    },
    salesTrend,
    statusDistribution,
    recentOrders
  };
};

module.exports = {
  getDashboardStats
};
