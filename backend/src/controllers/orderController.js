import Order from '../models/Order.js';
import { getNow } from '../services/clockService.js';
import { getDeliveryDate, getDeliveryInfo } from '../services/cutoffService.js';
import { endOfDay, formatDateFr, parseDateKey } from '../services/dateUtils.js';
import {
  buildOrderItems,
  computeOrderTotals,
  getActiveZone,
} from '../services/orderService.js';

const ORDER_STATUSES = [
  'en_attente',
  'verrouillee',
  'en_preparation',
  'prete',
  'livree',
  'annulee',
];

const presentOrder = (order) => {
  const value = order.toObject ? order.toObject() : order;
  return {
    ...value,
    deliveryLabel: formatDateFr(value.deliveryDate),
  };
};

// Client : GET /api/orders/delivery-info
export const getDeliveryInfoHandler = (_req, res) => {
  res.json(getDeliveryInfo());
};

// Client : POST /api/orders
export const createOrder = async (req, res) => {
  try {
    const { items, postalCode, address, notes } = req.body;
    const orderItems = await buildOrderItems(items);
    const zone = await getActiveZone(postalCode);
    const totals = computeOrderTotals(orderItems, zone.deliveryFee);
    const deliveryDate = getDeliveryDate();

    const order = await Order.create({
      client: req.user._id,
      items: orderItems,
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      postalCode: zone.code,
      city: zone.city,
      address: address?.trim() || '',
      notes: notes?.trim() || '',
      deliveryDate,
      status: 'en_attente',
      source: 'precommande',
    });

    const deliveryInfo = getDeliveryInfo();

    res.status(201).json({
      message: `Précommande enregistrée pour le ${formatDateFr(deliveryDate)}.`,
      order: presentOrder(order),
      deliveryInfo,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message:
        error.status === 400 || error.status === 403
          ? error.message
          : 'Une erreur est survenue lors de la création de la précommande.',
      error: error.message,
    });
  }
};

// Client : GET /api/orders/mine
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ client: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(orders.map(presentOrder));
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger vos précommandes.',
      error: error.message,
    });
  }
};

// Client : GET /api/orders/:id
export const getMyOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Précommande introuvable.' });
    }

    if (
      String(order.client) !== String(req.user._id) &&
      !['boulanger', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Accès refusé à cette commande.' });
    }

    res.json(presentOrder(order));
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger cette précommande.',
      error: error.message,
    });
  }
};

// Boulanger / Admin (lecture) : GET /api/orders
export const getOrders = async (req, res) => {
  try {
    const { status, date } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (date) {
      const day = parseDateKey(date);
      if (day) {
        filter.deliveryDate = { $gte: day, $lte: endOfDay(day) };
      }
    }

    const orders = await Order.find(filter)
      .populate('client', 'name email postalCode')
      .sort({ deliveryDate: 1, createdAt: -1 });

    res.json(orders.map(presentOrder));
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger les commandes.',
      error: error.message,
    });
  }
};

// Client : PATCH /api/orders/:id/cancel
export const cancelMyOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Précommande introuvable.' });
    }

    if (String(order.client) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Accès refusé à cette commande.' });
    }

    if (order.status !== 'en_attente') {
      return res.status(400).json({
        message:
          'Cette précommande est déjà verrouillée : elle ne peut plus être annulée.',
      });
    }

    order.status = 'annulee';
    await order.save();

    res.json({
      message: 'Précommande annulée.',
      order: presentOrder(order),
    });
  } catch (error) {
    res.status(500).json({
      message: "Impossible d'annuler cette précommande.",
      error: error.message,
    });
  }
};

// Boulanger : PATCH /api/orders/:id/status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Statut de commande invalide.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Commande introuvable.' });
    }

    order.status = status;
    if (status === 'verrouillee' && !order.lockedAt) {
      order.lockedAt = getNow();
    }
    await order.save();

    res.json({
      message: 'Statut de la commande mis à jour.',
      order: presentOrder(order),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de mettre à jour le statut.',
      error: error.message,
    });
  }
};
