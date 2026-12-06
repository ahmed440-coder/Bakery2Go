import express from 'express';
import {
  createSubscription,
  getMySubscriptions,
  getSubscriptions,
  updateSubscription,
  updateSubscriptionStatus,
} from '../controllers/subscriptionController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Endpoints acheteur : strictement réservés au rôle client.
router.post('/', protect, authorizeRoles('client'), createSubscription);
router.get('/mine', protect, authorizeRoles('client'), getMySubscriptions);
router.patch('/:id', protect, authorizeRoles('client'), updateSubscription);
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('client'),
  updateSubscriptionStatus
);

// Lecture de supervision réservée à l'administrateur. Le boulanger consulte
// les quantités agrégées dans la feuille de production, pas les abonnements.
router.get('/', protect, authorizeRoles('admin'), getSubscriptions);

export default router;
