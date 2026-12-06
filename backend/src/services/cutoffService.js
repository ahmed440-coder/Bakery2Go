import { getNow } from './clockService.js';
import {
  addDaysToDateKey,
  dateKeyToStorageDate,
  formatDateFr,
  getTimeZoneOffsetMinutes,
  getZonedDateKey,
  getZonedHour,
  getZonedParts,
} from './dateUtils.js';

// Coupure officielle de la boulangerie. En Tunisie (UTC+1), une précommande
// passée entre 00 h 00 et 06 h 59 appartient déjà au cycle suivant : elle est
// reportée au surlendemain (J+2). À partir de 07 h 00, la livraison du
// lendemain (J+1) redevient disponible.
export const CUTOFF_HOUR = 0;
export const MORNING_CUTOFF_HOUR = 7;

export const isAfterMidnightCutoff = (now = getNow()) =>
  getZonedHour(now) < MORNING_CUTOFF_HOUR;

export const getDeliveryDateKey = (now = getNow()) => {
  const offset = isAfterMidnightCutoff(now) ? 2 : 1;
  return addDaysToDateKey(getZonedDateKey(now), offset);
};

// Date de livraison normalisée à midi UTC : le jour calendaire reste identique
// dans MongoDB et dans l'interface, quel que soit le fuseau d'affichage.
export const getDeliveryDate = (now = getNow()) =>
  dateKeyToStorageDate(getDeliveryDateKey(now));

const getNextMorningCutoff = (now) => {
  const { year, month, day, hour } = getZonedParts(now);
  const offsetMinutes = getTimeZoneOffsetMinutes(now);
  const todayCutoff = new Date(
    Date.UTC(year, month - 1, day, MORNING_CUTOFF_HOUR) -
      offsetMinutes * 60000
  );

  return hour < MORNING_CUTOFF_HOUR
    ? todayCutoff
    : new Date(todayCutoff.getTime() + 24 * 60 * 60 * 1000);
};

export const getDeliveryInfo = (now = getNow()) => {
  const afterCutoff = isAfterMidnightCutoff(now);
  const deliveryDateKey = getDeliveryDateKey(now);
  const deliveryDate = dateKeyToStorageDate(deliveryDateKey);
  const deliveryLabel = formatDateFr(deliveryDate);

  return {
    now: now.toISOString(),
    cutoffAt: getNextMorningCutoff(now).toISOString(),
    deliveryDate: deliveryDate.toISOString(),
    deliveryDateKey,
    deliveryLabel,
    offset: afterCutoff ? 'J+2' : 'J+1',
    afterMidnight: afterCutoff,
    message: afterCutoff
      ? `Commande passée après minuit : votre précommande est reportée au ${deliveryLabel} (J+2).`
      : `Commande passée en journée : livraison prévue le ${deliveryLabel} (J+1).`,
  };
};
