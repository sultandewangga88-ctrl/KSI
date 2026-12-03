const pool = require('../config/database');

async function getGlobalStocksWithFallback(filters = {}) {
  let sql = `
    SELECT s.*, se.code AS exchange_code, se.name AS exchange_name, se.country, se.currency,
           sa.recommendation, sa.target_price, sa.risk_level, sa.summary,
           sa.fundamental_analysis, sa.technical_analysis, sa.rationale,
           sa.per_ratio, sa.pbv_ratio, sa.roe_percent, sa.der_ratio, sa.dividend_yield, sa.analysis_date
    FROM stocks s
    JOIN stock_exchanges se ON se.id = s.exchange_id
    LEFT JOIN stock_analyses sa ON sa.stock_id = s.id
    WHERE 1=1
  `;
  const params = [];
  if (filters.country && filters.country !== 'ALL') {
    sql += ' AND se.country = ?';
    params.push(filters.country);
  }
  if (filters.exchange && filters.exchange !== 'ALL') {
    sql += ' AND se.code = ?';
    params.push(filters.exchange);
  }
  if (filters.sector && filters.sector !== 'ALL') {
    sql += ' AND s.sector = ?';
    params.push(filters.sector);
  }
  if (filters.q) {
    sql += ' AND (s.ticker LIKE ? OR s.company_name LIKE ?)';
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = { getGlobalStocksWithFallback };
