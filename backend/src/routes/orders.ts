import express from 'express';
import { createOrder, getOrders, getOrderBook } from '../controllers/orderController';
import { authenticate } from '../middleware/auth';
import { apiLimiter } from '../middleware/rateLimit';

const router = express.Router();

router.post('/', authenticate, apiLimiter, createOrder);
router.get('/', authenticate, getOrders);
router.get('/book/:symbol', authenticate, getOrderBook);

export default router;
