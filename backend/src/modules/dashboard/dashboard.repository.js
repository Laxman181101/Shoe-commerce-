const prisma = require('../../config/db');

const getDashboardStats = async () => {
  // 1. Core KPIs
  const totalUsersCount = await prisma.user.count({ where: { role: 'USER' } });
  const totalOrdersCount = await prisma.order.count();
  const totalProductsCount = await prisma.product.count();
  
  // Total Revenue (only from successful payments)
  const revenueAggregation = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { status: 'SUCCESS' }
  });
  const totalRevenue = revenueAggregation._sum.amount || 0;

  // Average Order Value (AOV)
  const aov = totalOrdersCount > 0 ? (totalRevenue / totalOrdersCount).toFixed(2) : 0;

  // 2. Order Status Distribution
  const orderStatusDistribution = await prisma.order.groupBy({
    by: ['status'],
    _count: {
      id: true
    }
  });

  // 3. Low Stock Alerts (Stock < 10)
  const lowStockProducts = await prisma.product.findMany({
    where: { stock: { lt: 10 } },
    select: { id: true, name: true, stock: true, price: true },
    take: 10,
    orderBy: { stock: 'asc' }
  });

  // 4. Monthly Revenue (Current Year)
  const currentYear = new Date().getFullYear();
  const startOfYear = new Date(`${currentYear}-01-01T00:00:00.000Z`);
  
  const currentYearPayments = await prisma.payment.findMany({
    where: {
      status: 'SUCCESS',
      createdAt: { gte: startOfYear }
    },
    select: { amount: true, createdAt: true }
  });

  const monthlyRevenue = Array(12).fill(0);
  currentYearPayments.forEach(payment => {
    const month = payment.createdAt.getMonth(); // 0 - 11
    monthlyRevenue[month] += payment.amount;
  });

  // 5. Top 5 Best Selling Products
  const topSellingProductIds = await prisma.orderItem.groupBy({
    by: ['productId'],
    _sum: {
      quantity: true
    },
    orderBy: {
      _sum: {
        quantity: 'desc'
      }
    },
    take: 5
  });

  // Fetch product details for top selling products
  const topSellingProducts = await Promise.all(
    topSellingProductIds.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { id: true, name: true, price: true, imageUrl: true }
      });
      return {
        ...product,
        totalSold: item._sum.quantity
      };
    })
  );

  // 6. Recent Activity
  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      items: { select: { quantity: true, product: { select: { name: true } } } }
    }
  });

  const recentUsers = await prisma.user.findMany({
    where: { role: 'USER' },
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, createdAt: true, isVerified: true }
  });

  return {
    kpis: {
      totalUsers: totalUsersCount,
      totalOrders: totalOrdersCount,
      totalProducts: totalProductsCount,
      totalRevenue,
      averageOrderValue: parseFloat(aov)
    },
    orderStatusDistribution: orderStatusDistribution.map(item => ({
      status: item.status,
      count: item._count.id
    })),
    lowStockProducts,
    monthlyRevenue: monthlyRevenue.map((amount, index) => ({
      month: new Date(0, index).toLocaleString('default', { month: 'short' }),
      revenue: amount
    })),
    topSellingProducts,
    recentOrders,
    recentUsers
  };
};

module.exports = {
  getDashboardStats
};
