import ProductionSheet from '../models/ProductionSheet.js';
import { getNow } from '../services/clockService.js';
import { formatDateFr, parseDateKey, toDateKey } from '../services/dateUtils.js';
import {
  generateProductionSheet,
  getProductionSheet,
} from '../services/productionSheetService.js';

// Boulanger : POST /api/production-sheets/generate
export const generateSheet = async (req, res) => {
  try {
    const requested = req.body?.date || req.query.date;
    const result = await generateProductionSheet({
      date: requested,
      user: req.user,
      source: 'manuel',
    });

    res.json({
      message: `Feuille de production du ${result.dateLabel} générée. ${result.newlyLockedCount} commande(s) verrouillée(s).`,
      sheet: result.sheet,
      newlyLockedCount: result.newlyLockedCount,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de générer la feuille de production.',
      error: error.message,
    });
  }
};

// Boulanger : GET /api/production-sheets/:date
export const getSheetByDate = async (req, res) => {
  try {
    const parsed = parseDateKey(req.params.date);

    if (!parsed) {
      return res.status(400).json({
        message: 'Date invalide. Utilisez le format AAAA-MM-JJ.',
      });
    }

    const sheet = await getProductionSheet(parsed);

    if (!sheet) {
      return res.status(404).json({
        message: `Aucune feuille de production n'a encore été générée pour le ${formatDateFr(parsed)}.`,
        date: toDateKey(parsed),
      });
    }

    res.json(sheet);
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger la feuille de production.',
      error: error.message,
    });
  }
};

// Boulanger : GET /api/production-sheets
export const listSheets = async (_req, res) => {
  try {
    const sheets = await ProductionSheet.find()
      .sort({ date: -1 })
      .limit(21);

    res.json({
      today: toDateKey(getNow()),
      sheets,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de charger les feuilles de production.',
      error: error.message,
    });
  }
};
