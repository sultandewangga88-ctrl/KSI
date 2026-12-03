const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { uploadImageMax2MB } = require('../middlewares/uploadMiddleware');

router.put('/profile', authenticateToken, userController.updateProfile);
router.put('/change-password', authenticateToken, userController.changePassword);
router.post('/avatar', authenticateToken, uploadImageMax2MB.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Pilih file foto JPG/JPEG/PNG maksimal 2 MB.' });
  res.json({ message: 'Foto profil berhasil diunggah.', avatarUrl: `/uploads/avatars/${req.file.filename}` });
});

module.exports = router;
