const multer = require('multer');
const path = require('path');

const ALLOWED_MIMES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'proof' ? 'uploads/payments' : 'uploads/avatars';
    cb(null, path.join(__dirname, '..', folder));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}_${Date.now()}${ext}`);
  }
});

const uploadImageMax2MB = multer({
  storage,
  limits: { fileSize: MAX_AVATAR_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIMES.includes(file.mimetype)) {
      return cb(new Error('Format file tidak sesuai! Hanya JPG, JPEG, atau PNG yang diizinkan.'));
    }
    cb(null, true);
  }
});

module.exports = { uploadImageMax2MB };
