import {
  clearClockOverride,
  getClockState,
  setClockOverride,
} from '../services/clockService.js';

const ensureDevClock = (_req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      message: 'L’horloge de démonstration est désactivée en production.',
    });
  }
  next();
};

// Boulanger (hors production) : GET /api/dev/clock
export const getDevClock = (req, res) => {
  res.json({
    ...getClockState(),
    message:
      'Horloge de démonstration. Envoyez { "now": "2026-12-05T23:59:00" } pour simuler une heure.',
  });
};

// Boulanger (hors production) : POST /api/dev/clock
export const setDevClock = (req, res) => {
  try {
    const { now, reset } = req.body || {};

    if (reset) {
      const state = clearClockOverride();
      return res.json({
        ...state,
        message: 'Horloge de démonstration réinitialisée sur l’heure réelle.',
      });
    }

    if (!now) {
      return res.status(400).json({
        message: 'Fournissez une date ISO dans le champ « now ».',
      });
    }

    const state = setClockOverride(now);
    res.json({
      ...state,
      message: `Horloge simulée sur le ${new Date(state.now).toLocaleString('fr-FR')}.`,
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

// Boulanger (hors production) : DELETE /api/dev/clock
export const clearDevClock = (req, res) => {
  const state = clearClockOverride();
  res.json({
    ...state,
    message: 'Horloge de démonstration réinitialisée sur l’heure réelle.',
  });
};

export { ensureDevClock };
