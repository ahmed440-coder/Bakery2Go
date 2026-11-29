import express from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.post('/', protect, authorizeRoles('boulanger', 'admin'), createProduct);
router.patch('/:id', protect, authorizeRoles('boulanger', 'admin'), updateProduct);
router.delete('/:id', protect, authorizeRoles('boulanger', 'admin'), deleteProduct);

export default router;