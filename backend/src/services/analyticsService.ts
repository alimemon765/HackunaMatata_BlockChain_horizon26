import pool from '../config/database';

// Existing analytics used by the current frontend dashboard
export const getAnalytics = async () => {
  const totalTradesResult = await pool.query('SELECT COUNT(*) as count FROM trades');
  const totalTrades = parseInt(totalTradesResult.rows[0].count);

  const successfulSettlementsResult = await pool.query(
    "SELECT COUNT(*) as count FROM trades WHERE status = 'settled'"
  );
  const successfulSettlements = parseInt(successfulSettlementsResult.rows[0].count);

  const failedSettlementsResult = await pool.query(
    "SELECT COUNT(*) as count FROM trades WHERE status = 'failed'"
  );
  const failedSettlements = parseInt(failedSettlementsResult.rows[0].count);

  const avgSettlementTimeResult = await pool.query(
    `SELECT AVG(settlement_time_seconds) as avg_time 
     FROM trades 
     WHERE status = 'settled' AND settlement_time_seconds IS NOT NULL`
  );
  const avgSettlementTime = parseFloat(avgSettlementTimeResult.rows[0].avg_time || '0');

  const totalVolumeResult = await pool.query(
    "SELECT SUM(quantity * price) as total_volume FROM trades WHERE status = 'settled'"
  );
  const totalVolume = parseFloat(totalVolumeResult.rows[0].total_volume || '0');

  const tradesByHourResult = await pool.query(
    `SELECT 
      DATE_TRUNC('hour', created_at) as hour,
      COUNT(*) as count
     FROM trades
     WHERE created_at > NOW() - INTERVAL '24 hours'
     GROUP BY hour
     ORDER BY hour ASC`
  );

  return {
    totalTrades,
    successfulSettlements,
    failedSettlements,
    avgSettlementTimeSeconds: Math.round(avgSettlementTime),
    totalVolume,
    tradesByHour: tradesByHourResult.rows,
  };
};

// System-wide analytics used by /api/v1/analytics/system
export const getSystemAnalytics = async () => {
  const totalTradesResult = await pool.query('SELECT COUNT(*) as count FROM trades');
  const totalTrades = parseInt(totalTradesResult.rows[0].count);

  const successfulSettlementsResult = await pool.query(
    "SELECT COUNT(*) as count FROM transactions WHERE status IN ('confirmed', 'completed')"
  );
  const successfulSettlements = parseInt(successfulSettlementsResult.rows[0].count || '0');

  const failedTradesResult = await pool.query(
    "SELECT COUNT(*) as count FROM trades WHERE status = 'failed'"
  );
  const failedTrades = parseInt(failedTradesResult.rows[0].count || '0');

  const avgSettlementTimeResult = await pool.query(
    `SELECT AVG(settlement_time_seconds) as avg_time 
     FROM trades 
     WHERE status = 'settled' AND settlement_time_seconds IS NOT NULL`
  );
  const avgSettlementTime = parseFloat(avgSettlementTimeResult.rows[0].avg_time || '0');

  const totalVolumeResult = await pool.query(
    "SELECT SUM(quantity * price) as total_volume FROM trades WHERE status = 'settled'"
  );
  const totalVolume = parseFloat(totalVolumeResult.rows[0].total_volume || '0');

  return {
    totalTrades,
    successfulSettlements,
    failedTrades,
    avgSettlementTime,
    totalVolume,
  };
};
