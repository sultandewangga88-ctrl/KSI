const rateLimit = require('express-rate-limit');

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak permintaan reset password. Silakan coba kembali setelah 15 menit.'
  }
});

const apiGeneralLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 120
});

module.exports = { passwordResetLimiter, apiGeneralLimiter };
