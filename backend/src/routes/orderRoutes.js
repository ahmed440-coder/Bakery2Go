import express from 'express';
import {
  cancelMyOrder,
  createExpressOrder,
  createOrder,
  getDeliveryInfoHandler,
  getMyOrder,
  getMyOrders,
  getOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Endpoints acheteur : strictement réservés au rôle client.
router.get(
  '/delivery-info',
  protect,
  authorizeRoles('client'),
  getDeliveryInfoHandler
);
router.post('/', protect, authorizeRoles('client'), createOrder);
router.post('/express', protect, authorizeRoles('client'), createExpressOrder);
router.get('/mine', protect, authorizeRoles('client'), getMyOrders);
router.patch('/:id/cancel', protect, authorizeRoles('client'), cancelMyOrder);

// Supervision / préparation : lecture pour le boulanger et l'administrateur.
router.get('/', protect, authorizeRoles('boulanger', 'admin'), getOrders);
router.get('/:id', protect, getMyOrder);

// Seul le boulanger fait avancer la préparation d'une commande.
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('boulanger'),
  updateOrderStatus
);

export default router;
