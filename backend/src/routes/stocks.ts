import express from 'express';
import pool from '../config/database';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM stocks ORDER BY symbol ASC'
    );
    res.json({ stocks: result.rows });
  } catch (error: any) {
    console.error('Get stocks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:symbol', optionalAuth, async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await pool.query(
      'SELECT * FROM stocks WHERE symbol = $1',
      [symbol]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Stock not found' });
    }
    
    res.json({ stock: result.rows[0] });
  } catch (error: any) {
    console.error('Get stock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
