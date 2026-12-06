import Subscription from '../models/Subscription.js';
import { getNow } from '../services/clockService.js';
import { parseDateKey, startOfDay } from '../services/dateUtils.js';
import {
  buildOrderItems,
  getActiveZone,
  httpError,
} from '../services/orderService.js';

const ACTIVE_STATUSES = ['active', 'en_pause', 'annulee'];

const normalizeWeekdays = (value) => {
  const days = Array.isArray(value) ? value : [];
  const unique = [...new Set(days.map((day) => Number(day)))];

  if (
    unique.length === 0 ||
    unique.some((day) => !Number.isInteger(day) || day < 0 || day > 6)
  ) {
    throw httpError(
      400,
      'Sélectionnez au moins un jour de livraison valide (lundi à dimanche).'
    );
  }

  return unique.sort((a, b) => a - b);
};

const toSubscriptionItems = (items) =>
  items.map((item) => ({
    product: item.product,
    name: item.name,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  }));

const resolveStartDate = (value) => {
  const today = startOfDay(getNow());
  if (!value) return today;

  const parsed = parseDateKey(value);
  if (!parsed) {
    throw httpError(400, 'La date de début de l’abonnement est invalide.');
  }

  if (parsed < today) {
    throw httpError(
      400,
      'La date de début de l’abonnement ne peut pas être dans le passé.'
    );
  }

  return parsed;
};

// Client : POST /api/subscriptions
export const createSubscription = async (req, res) => {
  try {
    const { label, items, weekdays, postalCode, address, startDate } = req.body;

    const weekdaysList = normalizeWeekdays(weekdays);
    const subscriptionItems = toSubscriptionItems(await buildOrderItems(items));
    const zone = await getActiveZone(postalCode);
    const normalizedStart = resolveStartDate(startDate);

    const subscription = await Subscription.create({
      client: req.user._id,
      label: label?.trim() || 'Mon abonnement',
      items: subscriptionItems,
      weekdays: weekdaysList,
      postalCode: zone.code,
      city: zone.city,
      address: address?.trim() || '',
      startDate: normalizedStart,
      status: 'active',
    });

    res.status(201).json({
      message: 'Abonnement créé. Il sera pris en compte dès son premier jour actif.',
      subscription,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message:
        error.status === 400 || error.status === 403
          ? error.message
          : 'Une erreur est survenue lors de la création de l’abonnement.',
      error: error.message,
    });
  }
};

// Client : GET /api/subscriptions/mine
export const getMySubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      client: req.user._id,
    }).sort({ status: 1, createdAt: -1 });

    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger vos abonnements.',
      error: error.message,
    });
  }
};

// Administrateur (lecture seule) : GET /api/subscriptions
export const getSubscriptions = async (req, res) => {
  try {
    const { status = 'active' } = req.query;
    const filter = ACTIVE_STATUSES.includes(status) ? { status } : {};

    const subscriptions = await Subscription.find(filter)
      .populate('client', 'name email postalCode')
      .sort({ createdAt: -1 });

    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger les abonnements.',
      error: error.message,
    });
  }
};

// Client : PATCH /api/subscriptions/:id
export const updateSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
      return res.status(404).json({ message: 'Abonnement introuvable.' });
    }
    if (String(subscription.client) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Accès refusé à cet abonnement.' });
    }
    if (subscription.status === 'annulee') {
      return res.status(400).json({
        message: 'Un abonnement annulé ne peut plus être modifié.',
      });
    }

    const { label, items, weekdays, postalCode, address, startDate } = req.body;

    if (items !== undefined) {
      subscription.items = toSubscriptionItems(await buildOrderItems(items));
    }
    if (weekdays !== undefined) {
      subscription.weekdays = normalizeWeekdays(weekdays);
    }
    if (postalCode !== undefined) {
      const zone = await getActiveZone(postalCode);
      subscription.postalCode = zone.code;
      subscription.city = zone.city;
    }
    if (address !== undefined) {
      subscription.address = address.trim();
    }
    if (label !== undefined) {
      subscription.label = label.trim() || 'Mon abonnement';
    }
    if (startDate !== undefined) {
      subscription.startDate = resolveStartDate(startDate);
    }

    await subscription.save();

    res.json({
      message: 'Abonnement mis à jour.',
      subscription,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message:
        error.status === 400 || error.status === 403
          ? error.message
          : 'Impossible de modifier cet abonnement.',
      error: error.message,
    });
  }
};

// Client : PATCH /api/subscriptions/:id/status
export const updateSubscriptionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['active', 'en_pause', 'annulee'].includes(status)) {
      return res.status(400).json({
        message:
          'Statut invalide. Utilisez « active », « en_pause » ou « annulee ».',
      });
    }

    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
      return res.status(404).json({ message: 'Abonnement introuvable.' });
    }
    if (String(subscription.client) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Accès refusé à cet abonnement.' });
    }
    if (subscription.status === 'annulee') {
      return res.status(400).json({
        message: 'Cet abonnement est déjà annulé.',
      });
    }

    subscription.status = status;

    if (status === 'en_pause') {
      subscription.pausedAt = getNow();
    } else if (status === 'active') {
      subscription.pausedAt = undefined;
    } else if (status === 'annulee') {
      subscription.cancelledAt = getNow();
    }

    await subscription.save();

    const messages = {
      active: 'Abonnement réactivé.',
      en_pause: 'Abonnement mis en pause.',
      annulee: 'Abonnement annulé.',
    };

    res.json({ message: messages[status], subscription });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de changer le statut de cet abonnement.',
      error: error.message,
    });
  }
};
