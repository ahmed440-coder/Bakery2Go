import express from 'express';
import {
  clearDevClock,
  ensureDevClock,
  getDevClock,
  setDevClock,
} from '../controllers/devController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Seul le boulanger peut faire avancer l'horloge de démonstration. Tous les
// rôles lisent l'heure active via GET /api/clock.
router.use(protect, authorizeRoles('boulanger'), ensureDevClock);

router.get('/clock', getDevClock);
router.post('/clock', setDevClock);
router.delete('/clock', clearDevClock);

export default router;
