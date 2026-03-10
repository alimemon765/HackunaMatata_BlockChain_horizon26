import pool from '../config/database';

export interface FraudAlert {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
}

export const detectFraud = async (tradeId: number): Promise<FraudAlert[]> => {
  const alerts: FraudAlert[] = [];
  
  const tradeResult = await pool.query(
    `SELECT buyer_id, seller_id, stock_symbol, price, quantity, created_at 
     FROM trades WHERE trade_id = $1`,
    [tradeId]
  );
  
  if (tradeResult.rows.length === 0) {
    return alerts;
  }
  
  const trade = tradeResult.rows[0];
  
  // Check for wash trading (same buyer and seller)
  if (trade.buyer_id === trade.seller_id) {
    alerts.push({
      type: 'wash_trading',
      severity: 'high',
      message: 'Same buyer and seller detected - potential wash trading'
    });
  }
  
  // Check for circular trading pattern
  const circularTradesResult = await pool.query(
    `SELECT COUNT(*) as count FROM trades 
     WHERE (buyer_id = $1 AND seller_id = $2) 
        OR (buyer_id = $2 AND seller_id = $1)
     AND created_at > NOW() - INTERVAL '1 hour'`,
    [trade.buyer_id, trade.seller_id]
  );
  
  if (parseInt(circularTradesResult.rows[0].count) > 5) {
    alerts.push({
      type: 'circular_trading',
      severity: 'medium',
      message: 'Repeated trading between same parties detected'
    });
  }
  
  // Check for abnormal volume
  const volumeResult = await pool.query(
    `SELECT SUM(quantity * price) as total_volume FROM trades 
     WHERE stock_symbol = $1 
     AND created_at > NOW() - INTERVAL '1 hour'`,
    [trade.stock_symbol]
  );
  
  const avgVolumeResult = await pool.query(
    `SELECT AVG(quantity * price) as avg_volume FROM trades 
     WHERE stock_symbol = $1 
     AND created_at > NOW() - INTERVAL '24 hours'`,
    [trade.stock_symbol]
  );
  
  const currentVolume = parseFloat(volumeResult.rows[0].total_volume || '0');
  const avgVolume = parseFloat(avgVolumeResult.rows[0].avg_volume || '0');
  
  if (avgVolume > 0 && currentVolume > avgVolume * 10) {
    alerts.push({
      type: 'abnormal_volume',
      severity: 'medium',
      message: 'Unusually high trading volume detected'
    });
  }
  
  // Save alerts to database
  for (const alert of alerts) {
    await pool.query(
      `INSERT INTO alerts (trade_id, user_id, type, severity, message) 
       VALUES ($1, $2, $3, $4, $5)`,
      [tradeId, trade.buyer_id, alert.type, alert.severity, alert.message]
    );
  }
  
  return alerts;
};
