import { getNow } from './clockService.js';
import {
  dateKeyToStorageDate,
  getTimeZoneOffsetMinutes,
  getZonedDateKey,
  getZonedHour,
  getZonedParts,
} from './dateUtils.js';

// Fenêtre de vente express des invendus (US8 / CT2) : 07 h 00 -> 15 h 00.
// Les heures sont évaluées dans le fuseau de la boulangerie (Africa/Tunis),
// jamais dans celui du serveur.
export const EXPRESS_OPEN_HOUR = 7;
export const EXPRESS_CLOSE_HOUR = 15;

export const isExpressWindowOpen = (now = getNow()) => {
  const hour = getZonedHour(now);
  return hour >= EXPRESS_OPEN_HOUR && hour < EXPRESS_CLOSE_HOUR;
};

const zonedHourInstant = (now, hour) => {
  const { year, month, day } = getZonedParts(now);
  const offsetMinutes = getTimeZoneOffsetMinutes(now);
  return new Date(
    Date.UTC(year, month - 1, day, hour) - offsetMinutes * 60000
  );
};

export const getExpressWindowInfo = (now = getNow()) => {
  const open = isExpressWindowOpen(now);
  const todayOpen = zonedHourInstant(now, EXPRESS_OPEN_HOUR);
  const todayClose = zonedHourInstant(now, EXPRESS_CLOSE_HOUR);
  const dayMs = 24 * 60 * 60 * 1000;
  const afterClose = now.getTime() >= todayClose.getTime();

  return {
    open,
    opensAt: (afterClose
      ? new Date(todayOpen.getTime() + dayMs)
      : todayOpen
    ).toISOString(),
    closesAt: (afterClose
      ? new Date(todayClose.getTime() + dayMs)
      : todayClose
    ).toISOString(),
    message: open
      ? 'Vente express ouverte jusqu’à 15 h 00.'
      : 'La vente express des surplus est ouverte de 07 h 00 à 15 h 00.',
  };
};

export const assertExpressWindowOpen = (now = getNow()) => {
  if (isExpressWindowOpen(now)) return;

  const error = new Error(
    'La vente express des surplus est fermée : elle est ouverte uniquement entre 07 h 00 et 15 h 00.'
  );
  error.status = 400;
  throw error;
};

// Une commande express est livrée le jour même. La date est normalisée à midi
// UTC, comme toutes les dates de livraison de l'application.
export const getExpressDeliveryDate = (now = getNow()) =>
  dateKeyToStorageDate(getZonedDateKey(now));
