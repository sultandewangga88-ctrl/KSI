const express = require('express');
const router = express.Router();
const zoomClassController = require('../controllers/zoomClassController');
const { authenticateToken } = require('../middlewares/authMiddleware');

router.get('/:id/zoom-link', authenticateToken, zoomClassController.getZoomLinkProtected);

module.exports = router;
