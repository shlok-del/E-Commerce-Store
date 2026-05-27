import { Router, Response, NextFunction } from 'express';
import { prisma } from '../lib/db';
import { requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/admin/stats (Admin dashboard stats)
router.get('/stats', requireAdmin, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Total revenue (sum of order totals where status is not PENDING and not CANCELLED)
    const paidOrders = await prisma.order.findMany({
      where: {
        status: {
          in: ['PROCESSING', 'SHIPPED', 'DELIVERED'],
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
    });

    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.total, 0);

    // 2. Total orders
    const totalOrders = await prisma.order.count();

    // 3. Total users (excluding admins, or all users)
    const totalUsers = await prisma.user.count({
      where: {
        role: 'CUSTOMER',
      },
    });

    // 4. Top products (based on OrderItem quantity sums)
    const orderItemsGrouped = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: 5,
    });

    const topProducts = await Promise.all(
      orderItemsGrouped.map(async (group) => {
        const product = await prisma.product.findUnique({
          where: { id: group.productId },
        });
        const salesCount = group._sum.quantity || 0;
        return {
          id: group.productId,
          name: product?.name || 'Unknown Product',
          salesCount,
          revenue: parseFloat((salesCount * (product?.price || 0)).toFixed(2)),
          image: product?.images[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150',
        };
      })
    );

    // 5. Monthly Sales (Past 6 months grouping)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySalesMap: Record<string, number> = {};

    // Pre-populate last 6 months in chronological order
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      monthlySalesMap[label] = 0;
    }

    paidOrders.forEach((order) => {
      const d = new Date(order.createdAt);
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (monthlySalesMap[label] !== undefined) {
        monthlySalesMap[label] += order.total;
      }
    });

    const monthlySales = Object.entries(monthlySalesMap).map(([month, sales]) => ({
      month,
      sales: parseFloat(sales.toFixed(2)),
    }));

    // 6. Recent Orders
    const recentOrders = await prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders,
        totalUsers,
        topProducts,
        monthlySales,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users (Admin: get user list with role badges)
router.get('/users', requireAdmin, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
