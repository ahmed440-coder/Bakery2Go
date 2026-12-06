import { getClockState } from '../services/clockService.js';

// Public : source unique de temps pour toutes les pages front.
// Le client ne peut pas modifier l'horloge, mais peut toujours lire l'heure
// applicative active (réelle ou simulée) afin d'éviter tout décalage visuel.
export const getCurrentClock = (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(getClockState());
};
