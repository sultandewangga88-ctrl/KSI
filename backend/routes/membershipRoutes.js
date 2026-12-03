const express = require('express');
const router = express.Router();
const membershipController = require('../controllers/membershipController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/rbacMiddleware');
const { uploadImageMax2MB } = require('../middlewares/uploadMiddleware');

router.post('/pay', authenticateToken, uploadImageMax2MB.single('proof'), membershipController.submitPayment);
router.post('/verify/:transactionId', authenticateToken, requireRole('admin'), membershipController.verifyPaymentByAdmin);

module.exports = router;
