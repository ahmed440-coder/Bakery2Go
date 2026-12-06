import User from '../models/User.js';
import Order from '../models/Order.js';
import Subscription from '../models/Subscription.js';
import Product from '../models/Product.js';
import PostalZone from '../models/PostalZone.js';
import ProductionSheet from '../models/ProductionSheet.js';
import { getClockState, getNow } from '../services/clockService.js';

const countByField = async (Model, field) => {
  const rows = await Model.aggregate([
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);

  return rows.reduce((counts, row) => {
    counts[row._id || 'inconnu'] = row.count;
    return counts;
  }, {});
};

// Administrateur : GET /api/admin/summary
// Vue strictement en lecture seule : aucune création, modification ou
// suppression de produit / zone postale n'est exposée ici.
export const getAdminSummary = async (_req, res) => {
  try {
    const [
      userTotal,
      usersByRole,
      subscriptionTotal,
      subscriptionsByStatus,
      orderTotal,
      ordersByStatus,
      ordersBySource,
      productTotal,
      productAvailable,
      zoneTotal,
      zoneActive,
      sheetTotal,
      latestSheet,
      recentOrders,
      recentSubscriptions,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      countByField(User, 'role'),
      Subscription.countDocuments(),
      countByField(Subscription, 'status'),
      Order.countDocuments(),
      countByField(Order, 'status'),
      countByField(Order, 'source'),
      Product.countDocuments(),
      Product.countDocuments({ isAvailable: true }),
      PostalZone.countDocuments(),
      PostalZone.countDocuments({ isActive: true }),
      ProductionSheet.countDocuments(),
      ProductionSheet.findOne()
        .sort({ date: -1 })
        .select('date sheetDate totalItems source generatedAt')
        .lean(),
      Order.find()
        .populate('client', 'name email')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Subscription.find()
        .populate('client', 'name email')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      User.find()
        .select('name email role createdAt')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    res.json({
      generatedAt: getNow().toISOString(),
      clock: getClockState(),
      users: {
        total: userTotal,
        byRole: usersByRole,
        recent: recentUsers,
      },
      subscriptions: {
        total: subscriptionTotal,
        active: subscriptionsByStatus.active || 0,
        paused: subscriptionsByStatus.en_pause || 0,
        cancelled: subscriptionsByStatus.annulee || 0,
        byStatus: subscriptionsByStatus,
        recent: recentSubscriptions.map((subscription) => ({
          _id: subscription._id,
          label: subscription.label,
          status: subscription.status,
          weekdays: subscription.weekdays,
          createdAt: subscription.createdAt,
          client: subscription.client,
        })),
      },
      orders: {
        total: orderTotal,
        byStatus: ordersByStatus,
        bySource: ordersBySource,
        recent: recentOrders.map((order) => ({
          _id: order._id,
          status: order.status,
          source: order.source,
          total: order.total,
          deliveryDate: order.deliveryDate,
          createdAt: order.createdAt,
          client: order.client,
          itemCount: (order.items || []).reduce(
            (sum, item) => sum + item.quantity,
            0
          ),
        })),
      },
      products: {
        total: productTotal,
        available: productAvailable,
      },
      zones: {
        total: zoneTotal,
        active: zoneActive,
      },
      productionSheets: {
        total: sheetTotal,
        latest: latestSheet,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger le tableau de bord administrateur.',
      error: error.message,
    });
  }
};
