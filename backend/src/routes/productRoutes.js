import express from 'express';
import {
  createProduct,
  deleteProduct,
  getProducts,
  getSurplusManagement,
  getSurplusProducts,
  updateProduct,
  updateSurplusStock,
} from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);

// Surplus express (US7 / US8) : lecture publique, publication boulanger.
router.get('/surplus/manage', protect, authorizeRoles('boulanger'), getSurplusManagement);
router.get('/surplus', getSurplusProducts);
router.patch(
  '/:id/surplus',
  protect,
  authorizeRoles('boulanger'),
  updateSurplusStock
);

router.post('/', protect, authorizeRoles('boulanger', 'admin'), createProduct);
router.patch('/:id', protect, authorizeRoles('boulanger', 'admin'), updateProduct);
router.delete('/:id', protect, authorizeRoles('boulanger', 'admin'), deleteProduct);

export default router;
