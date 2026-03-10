import pool from '../config/database';
import crypto from 'crypto';

export const settleTrade = async (tradeId: number) => {
  // Load trade to ensure it exists
  const tradeResult = await pool.query(
    'SELECT trade_id, status, created_at FROM trades WHERE trade_id = $1',
    [tradeId]
  );

  if (tradeResult.rows.length === 0) {
    return;
  }

  const trade = tradeResult.rows[0];

  if (trade.status === 'settled' || trade.status === 'failed') {
    return;
  }

  // Simulate a fast settlement time between 1 and 5 seconds
  const settlementTimeSeconds = Math.max(1, Math.floor(Math.random() * 5));

  // Mark trade as settled
  await pool.query(
    `UPDATE trades 
     SET status = 'settled',
         settlement_time_seconds = $1,
         settled_at = NOW()
     WHERE trade_id = $2`,
    [settlementTimeSeconds, tradeId]
  );

  // Insert a simulated blockchain transaction record
  const randomHash = `0x${crypto.randomBytes(32).toString('hex')}`;

  await pool.query(
    `INSERT INTO transactions (trade_id, blockchain_tx_hash, status)
     VALUES ($1, $2, 'confirmed')
     ON CONFLICT (blockchain_tx_hash) DO NOTHING`,
    [tradeId, randomHash]
  );
};

