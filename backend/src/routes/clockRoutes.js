import express from 'express';
import { getCurrentClock } from '../controllers/clockController.js';

const router = express.Router();

router.get('/', getCurrentClock);

export default router;
