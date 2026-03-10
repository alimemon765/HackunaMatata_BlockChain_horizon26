import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { matchOrder } from '../services/orderMatchingService';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { stock_symbol, type, price, quantity } = req.body;
    
    if (!stock_symbol || !type || !price || !quantity) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (!['BUY', 'SELL'].includes(type)) {
      return res.status(400).json({ error: 'Type must be BUY or SELL' });
    }
    
    if (price <= 0 || quantity <= 0) {
      return res.status(400).json({ error: 'Price and quantity must be greater than 0' });
    }
    
    // Check if stock exists
    const stockResult = await pool.query(
      'SELECT * FROM stocks WHERE symbol = $1',
      [stock_symbol]
    );
    
    if (stockResult.rows.length === 0) {
      return res.status(404).json({ error: 'Stock not found' });
    }
    
    // Check wallet balance for BUY orders
    if (type === 'BUY') {
      const walletResult = await pool.query(
        'SELECT cash_balance FROM wallets WHERE user_id = $1',
        [req.userId]
      );
      
      if (walletResult.rows.length === 0) {
        return res.status(404).json({ error: 'Wallet not found' });
      }
      
      const cashBalance = parseFloat(walletResult.rows[0].cash_balance);
      const totalCost = price * quantity;
      
      if (cashBalance < totalCost) {
        return res.status(400).json({ error: 'Insufficient cash balance' });
      }
    }
    
    // Create order
    const orderResult = await pool.query(
      `INSERT INTO orders (user_id, stock_symbol, type, price, quantity, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [req.userId, stock_symbol, type, price, quantity]
    );
    
    const order = orderResult.rows[0];
    
    // Try to match order
    const tradeId = await matchOrder(order.order_id);
    
    if (tradeId) {
      return res.status(201).json({
        message: 'Order created and matched',
        order,
        tradeId,
      });
    }
    
    res.status(201).json({
      message: 'Order created',
      order,
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT o.*, s.name as stock_name 
       FROM orders o
       JOIN stocks s ON o.stock_symbol = s.symbol
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC
       LIMIT 100`,
      [req.userId]
    );
    
    res.json({ orders: result.rows });
  } catch (error: any) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getOrderBook = async (req: AuthRequest, res: Response) => {
  try {
    const { symbol } = req.params;
    
    const buyOrdersResult = await pool.query(
      `SELECT * FROM orders 
       WHERE stock_symbol = $1 AND type = 'BUY' AND status = 'pending'
       ORDER BY price DESC, created_at ASC
       LIMIT 20`,
      [symbol]
    );
    
    const sellOrdersResult = await pool.query(
      `SELECT * FROM orders 
       WHERE stock_symbol = $1 AND type = 'SELL' AND status = 'pending'
       ORDER BY price ASC, created_at ASC
       LIMIT 20`,
      [symbol]
    );
    
    res.json({
      buyOrders: buyOrdersResult.rows,
      sellOrders: sellOrdersResult.rows,
    });
  } catch (error: any) {
    console.error('Get order book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
