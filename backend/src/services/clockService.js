// Horloge applicative. En développement / démonstration, une horloge simulée
// peut être fixée via /api/dev/clock afin de tester la coupure de 00 h 00 à
// n'importe quelle heure. En production, l'override est toujours ignoré.

import { toDateKey } from './dateUtils.js';

let clockOverride = null;

const devClockEnabled = () => process.env.NODE_ENV !== 'production';

export const getNow = () => {
  if (devClockEnabled() && clockOverride) {
    return new Date(clockOverride);
  }
  return new Date();
};

export const getClockState = () => {
  const now = getNow();

  return {
    enabled: devClockEnabled(),
    override:
      devClockEnabled() && clockOverride ? clockOverride.toISOString() : null,
    now: now.toISOString(),
    todayKey: toDateKey(now),
  };
};

export const setClockOverride = (value) => {
  if (!devClockEnabled()) {
    const error = new Error('Horloge de démonstration désactivée en production.');
    error.status = 403;
    throw error;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const error = new Error('Date de démonstration invalide.');
    error.status = 400;
    throw error;
  }

  clockOverride = date;
  return getClockState();
};

export const clearClockOverride = () => {
  clockOverride = null;
  return getClockState();
};
