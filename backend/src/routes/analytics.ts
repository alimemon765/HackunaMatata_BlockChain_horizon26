import express from 'express';
import { getAnalytics, getSystemAnalytics } from '../services/analyticsService';
import { optionalAuth } from '../middleware/auth';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const analytics = await getAnalytics();
    res.json(analytics);
  } catch (error: any) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// System-level analytics used by the improved analytics dashboard
router.get('/system', optionalAuth, async (req, res) => {
  try {
    const analytics = await getSystemAnalytics();
    res.json(analytics);
  } catch (error: any) {
    console.error('Get system analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
