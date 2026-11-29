import express from 'express';
import {
  checkPostalCode,
  getAllZones,
  createZone,
  toggleZone,
} from '../controllers/postalZoneController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/check/:code', checkPostalCode);
router.get('/', getAllZones);
router.post('/', protect, authorizeRoles('admin'), createZone);
router.patch('/:id/toggle', protect, authorizeRoles('admin'), toggleZone);

export default router;