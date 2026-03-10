import express from 'express';
import pool from '../config/database';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/balance', authenticate, async (req: any, res) => {
  try {
    const result = await pool.query(
      `SELECT w.*, u.name as user_name 
       FROM wallets w
       JOIN users u ON w.user_id = u.id
       WHERE w.user_id = $1`,
      [req.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    
    res.json({ wallet: result.rows[0] });
  } catch (error: any) {
    console.error('Get wallet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
