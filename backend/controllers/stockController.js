const pool = require('../config/database');
const { getGlobalStocksWithFallback } = require('../services/stockApiService');
const { getMarketHistory } = require('../services/marketDataService');

exports.listStocks = async (req, res) => {
  try {
    const rows = await getGlobalStocksWithFallback(req.query);
    res.json({ dataMode: 'DEMO_SIMULATION', stocks: rows });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat daftar saham global.' });
  }
};

exports.getStockDetail = async (req, res) => {
  try {
    const { ticker } = req.params;
    const [rows] = await pool.query(
      `SELECT s.*, se.code AS exchange, se.country, se.currency, sa.*
       FROM stocks s
       JOIN stock_exchanges se ON se.id = s.exchange_id
       LEFT JOIN stock_analyses sa ON sa.stock_id = s.id
       WHERE s.ticker = ? LIMIT 1`,
      [ticker]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Saham tidak ditemukan.' });
    const [history] = await pool.query(
      'SELECT * FROM stock_price_history WHERE stock_id = ? ORDER BY recorded_at ASC',
      [rows[0].id]
    );
    res.json({ stock: rows[0], history });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memuat detail saham.' });
  }
};

exports.getStockHistory = async (req, res) => {
  try {
    const { ticker, exchange, period = '1M' } = req.query;

    if (!ticker || !exchange) {
      return res.status(400).json({
        ok: false,
        message: 'Ticker dan exchange wajib diisi.'
      });
    }

    const result = await getMarketHistory(ticker, exchange, period);

    res.json(result);
  } catch (err) {
    console.error('Stock history error:', err.message);

    res.status(502).json({
      ok: false,
      code: 'MARKET_DATA_ERROR',
      message: err.message || 'Gagal mengambil data historis saham.'
    });
  }
};
