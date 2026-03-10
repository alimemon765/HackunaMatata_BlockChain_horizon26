import pool from '../config/database';
import { settleTrade } from './settlementService';

export interface Order {
  order_id: number;
  user_id: number;
  stock_symbol: string;
  type: 'BUY' | 'SELL';
  price: number;
  quantity: number;
  status: string;
}

export const matchOrder = async (newOrderId: number): Promise<number | null> => {
  const newOrderResult = await pool.query(
    'SELECT * FROM orders WHERE order_id = $1',
    [newOrderId]
  );
  
  if (newOrderResult.rows.length === 0) {
    return null;
  }
  
  const newOrder = newOrderResult.rows[0];
  
  let matchQuery: string;
  let matchParams: any[];
  
  if (newOrder.type === 'BUY') {
    // Find lowest SELL order
    matchQuery = `
      SELECT * FROM orders 
      WHERE stock_symbol = $1 
        AND type = 'SELL' 
        AND status = 'pending'
        AND price <= $2
        AND user_id != $3
      ORDER BY price ASC, created_at ASC
      LIMIT 1
    `;
    matchParams = [newOrder.stock_symbol, newOrder.price, newOrder.user_id];
  } else {
    // Find highest BUY order
    matchQuery = `
      SELECT * FROM orders 
      WHERE stock_symbol = $1 
        AND type = 'BUY' 
        AND status = 'pending'
        AND price >= $2
        AND user_id != $3
      ORDER BY price DESC, created_at ASC
      LIMIT 1
    `;
    matchParams = [newOrder.stock_symbol, newOrder.price, newOrder.user_id];
  }
  
  const matchResult = await pool.query(matchQuery, matchParams);
  
  if (matchResult.rows.length === 0) {
    return null;
  }
  
  const matchedOrder = matchResult.rows[0];
  
  // Create trade
  const tradeQuantity = Math.min(newOrder.quantity, matchedOrder.quantity);
  const tradePrice = newOrder.type === 'BUY' ? matchedOrder.price : newOrder.price;
  
  const tradeResult = await pool.query(
    `INSERT INTO trades (buyer_id, seller_id, buy_order_id, sell_order_id, stock_symbol, price, quantity, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
     RETURNING trade_id`,
    [
      newOrder.type === 'BUY' ? newOrder.user_id : matchedOrder.user_id,
      newOrder.type === 'SELL' ? newOrder.user_id : matchedOrder.user_id,
      newOrder.type === 'BUY' ? newOrder.order_id : matchedOrder.order_id,
      newOrder.type === 'SELL' ? newOrder.order_id : matchedOrder.order_id,
      newOrder.stock_symbol,
      tradePrice,
      tradeQuantity
    ]
  );
  
  const tradeId = tradeResult.rows[0].trade_id;
  
  // Immediately settle the trade (simulated settlement + blockchain tx)
  await settleTrade(tradeId);

  // Update order statuses
  await pool.query(
    'UPDATE orders SET status = $1 WHERE order_id = $2',
    ['matched', newOrder.order_id]
  );
  
  await pool.query(
    'UPDATE orders SET status = $1 WHERE order_id = $2',
    ['matched', matchedOrder.order_id]
  );
  
  return tradeId;
};
