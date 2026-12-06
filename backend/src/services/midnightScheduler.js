import { getNow } from './clockService.js';
import { generateProductionSheet } from './productionSheetService.js';

let timer = null;

const scheduleNextMidnight = () => {
  // Le déclenchement réel suit l'horloge système, tandis que la journée
  // générée suit l'horloge applicative (réelle ou simulée) partagée par l'API.
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 1, 0);

  const delay = Math.max(1000, next.getTime() - now.getTime());

  timer = setTimeout(async () => {
    try {
      const result = await generateProductionSheet({
        date: getNow(),
        source: 'auto',
      });
      console.log(
        `[minuit] Feuille ${result.sheet.date} générée : ${result.sheet.totalItems} article(s), ${result.newlyLockedCount} commande(s) verrouillée(s).`
      );
    } catch (error) {
      console.error('[minuit] Échec de la génération automatique :', error.message);
    } finally {
      scheduleNextMidnight();
    }
  }, delay);

  if (typeof timer.unref === 'function') {
    timer.unref();
  }
};

export const startMidnightScheduler = () => {
  if (process.env.DISABLE_MIDNIGHT_SCHEDULER === 'true') {
    console.log('[minuit] Planificateur désactivé par variable d’environnement.');
    return null;
  }

  scheduleNextMidnight();
  console.log('[minuit] Planificateur de feuille de production démarré.');
  return timer;
};

export const stopMidnightScheduler = () => {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
};
