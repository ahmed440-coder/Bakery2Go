import Order from '../models/Order.js';
import Subscription from '../models/Subscription.js';
import ProductionSheet from '../models/ProductionSheet.js';
import { getNow } from './clockService.js';
import {
  endOfDay,
  formatDateFr,
  parseDateKey,
  startOfDay,
  toDateKey,
} from './dateUtils.js';

const SHEET_ORDER_STATUSES = [
  'en_attente',
  'verrouillee',
  'en_preparation',
  'prete',
  'livree',
];

const addToMap = (map, key, payload) => {
  const current = map.get(key) || {
    product: payload.product,
    name: payload.name,
    quantity: 0,
    orderQuantity: 0,
    subscriptionQuantity: 0,
  };

  current.quantity += payload.quantity;
  current.orderQuantity += payload.orderQuantity || 0;
  current.subscriptionQuantity += payload.subscriptionQuantity || 0;
  map.set(key, current);
};

// Agrège les précommandes et abonnements actifs d'une journée, verrouille les
// commandes encore en attente, puis enregistre une feuille unique par date.
// L'opération est idempotente : la feuille est recalculée depuis les données
// sources et l'index unique sur `date` empêche tout doublon.
export const generateProductionSheet = async ({
  date,
  user = null,
  source = 'manuel',
} = {}) => {
  const requestedDate = parseDateKey(date);
  const sheetDate = startOfDay(requestedDate || getNow());
  const dateKey = toDateKey(sheetDate);
  const dayStart = startOfDay(sheetDate);
  const dayEnd = endOfDay(sheetDate);
  const now = getNow();

  const orders = await Order.find({
    source: 'precommande',
    deliveryDate: { $gte: dayStart, $lte: dayEnd },
    status: { $in: SHEET_ORDER_STATUSES },
  });

  const pendingOrderIds = orders
    .filter((order) => order.status === 'en_attente')
    .map((order) => order._id);

  let newlyLockedCount = 0;

  if (pendingOrderIds.length > 0) {
    const lockResult = await Order.updateMany(
      { _id: { $in: pendingOrderIds }, status: 'en_attente' },
      { $set: { status: 'verrouillee', lockedAt: now } }
    );
    newlyLockedCount = lockResult.modifiedCount || 0;
  }

  // Jour de la semaine calculé depuis la clé calendaire (et non depuis le
  // fuseau local du serveur) pour rester aligné sur la date de la feuille.
  const [sheetYear, sheetMonth, sheetDay] = dateKey.split('-').map(Number);
  const dayOfWeek = new Date(
    Date.UTC(sheetYear, sheetMonth - 1, sheetDay)
  ).getUTCDay();

  const subscriptions = await Subscription.find({
    status: 'active',
    weekdays: dayOfWeek,
    startDate: { $lte: dayEnd },
  });

  const itemMap = new Map();

  for (const order of orders) {
    for (const item of order.items) {
      addToMap(itemMap, String(item.product), {
        product: item.product,
        name: item.name,
        quantity: item.quantity,
        orderQuantity: item.quantity,
      });
    }
  }

  for (const subscription of subscriptions) {
    for (const item of subscription.items) {
      addToMap(itemMap, String(item.product), {
        product: item.product,
        name: item.name,
        quantity: item.quantity,
        subscriptionQuantity: item.quantity,
      });
    }
  }

  const items = [...itemMap.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'fr')
  );

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const sheetUpdate = {
    date: dateKey,
    sheetDate,
    items,
    totalItems,
    orderCount: orders.length,
    lockedOrderCount: orders.length,
    subscriptionCount: subscriptions.length,
    generatedAt: now,
    generatedBy: user?._id || null,
    generatedByRole: user?.role || 'systeme',
    source,
  };

  let sheet;

  try {
    sheet = await ProductionSheet.findOneAndUpdate(
      { date: dateKey },
      { $set: sheetUpdate },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    // Deux générations simultanées (minuit + action manuelle) peuvent se
    // heurter sur l'index unique : on relit et met à jour la feuille gagnante.
    if (error?.code !== 11000) throw error;

    sheet = await ProductionSheet.findOneAndUpdate(
      { date: dateKey },
      { $set: sheetUpdate },
      { new: true }
    );
  }

  return {
    sheet,
    newlyLockedCount,
    dateLabel: formatDateFr(sheetDate),
  };
};

export const getProductionSheet = async (date) => {
  const sheetDate = parseDateKey(date) || startOfDay(getNow());
  return ProductionSheet.findOne({ date: toDateKey(sheetDate) });
};
