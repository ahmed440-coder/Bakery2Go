import express from 'express';
import {
  generateSheet,
  getSheetByDate,
  listSheets,
} from '../controllers/productionSheetController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// La feuille de production est un outil boulanger. L'administrateur consulte
// uniquement les métriques agrégées via /api/admin/summary.
router.use(protect, authorizeRoles('boulanger'));

router.get('/', listSheets);
router.post('/generate', generateSheet);
router.get('/:date', getSheetByDate);

export default router;
