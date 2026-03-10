import express from 'express';
import pool from '../config/database';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Middleware to check admin (simplified - in production, add proper admin check)
const isAdmin = async (req: any, res: any, next: any) => {
  // For demo purposes, allow any authenticated user
  // In production, check user role
  next();
};

router.post('/stocks', authenticate, isAdmin, async (req: any, res) => {
  try {
    const { symbol, name, contract_address, total_supply, current_price } = req.body;
    
    if (!symbol || !name) {
      return res.status(400).json({ error: 'Symbol and name are required' });
    }
    
    const result = await pool.query(
      `INSERT INTO stocks (symbol, name, contract_address, total_supply, current_price)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [symbol, name, contract_address || null, total_supply || 0, current_price || 0]
    );
    
    res.status(201).json({ stock: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Stock with this symbol already exists' });
    }
    console.error('Create stock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/users', authenticate, isAdmin, async (req: any, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, kyc_status, created_at FROM users ORDER BY created_at DESC`
    );
    res.json({ users: result.rows });
  } catch (error: any) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
