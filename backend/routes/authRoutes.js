const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { passwordResetLimiter } = require('../middlewares/rateLimitMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', passwordResetLimiter, authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;
