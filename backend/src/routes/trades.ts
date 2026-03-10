import express from 'express';
import pool from '../config/database';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticate, async (req: any, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, 
              s.name as stock_name,
              buyer.name as buyer_name,
              seller.name as seller_name
       FROM trades t
       JOIN stocks s ON t.stock_symbol = s.symbol
       JOIN users buyer ON t.buyer_id = buyer.id
       JOIN users seller ON t.seller_id = seller.id
       WHERE t.buyer_id = $1 OR t.seller_id = $1
       ORDER BY t.created_at DESC
       LIMIT 100`,
      [req.userId]
    );
    
    res.json({ trades: result.rows });
  } catch (error: any) {
    console.error('Get trades error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const getSettlementData = async () => {
  const pendingResult = await pool.query(
    `SELECT t.*, s.name as stock_name, tx.blockchain_tx_hash, tx.status as tx_status
     FROM trades t
     JOIN stocks s ON t.stock_symbol = s.symbol
     LEFT JOIN transactions tx ON tx.trade_id = t.trade_id
     WHERE t.status = 'pending' OR t.status = 'settling'
     ORDER BY t.created_at DESC`
  );

  const completedResult = await pool.query(
    `SELECT t.*, s.name as stock_name, tx.blockchain_tx_hash, tx.status as tx_status
     FROM trades t
     JOIN stocks s ON t.stock_symbol = s.symbol
     LEFT JOIN transactions tx ON tx.trade_id = t.trade_id
     WHERE t.status = 'settled'
     ORDER BY t.settled_at DESC
     LIMIT 50`
  );

  const failedResult = await pool.query(
    `SELECT t.*, s.name as stock_name, tx.blockchain_tx_hash, tx.status as tx_status
     FROM trades t
     JOIN stocks s ON t.stock_symbol = s.symbol
     LEFT JOIN transactions tx ON tx.trade_id = t.trade_id
     WHERE t.status = 'failed'
     ORDER BY t.created_at DESC
     LIMIT 50`
  );

  return {
    pending: pendingResult.rows,
    completed: completedResult.rows,
    failed: failedResult.rows,
  };
};

router.get('/settlement', authenticate, async (req: any, res) => {
  try {
    const data = await getSettlementData();
    res.json(data);
  } catch (error: any) {
    console.error('Get settlement data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// New endpoint as per spec: /api/v1/trades/settlements
router.get('/settlements', authenticate, async (req: any, res) => {
  try {
    const data = await getSettlementData();
    res.json(data);
  } catch (error: any) {
    console.error('Get settlements data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
