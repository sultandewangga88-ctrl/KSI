const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');

router.get('/', stockController.listStocks);

// Route history harus diletakkan sebelum /:ticker
router.get('/history', stockController.getStockHistory);

router.get('/:ticker', stockController.getStockDetail);

module.exports = router;