import express from 'express';
import { getAdminSummary } from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/summary', protect, authorizeRoles('admin'), getAdminSummary);

export default router;
