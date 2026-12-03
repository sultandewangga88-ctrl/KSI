/**
 * KSI-FIT Backend REST API Server (Node.js + Express + MySQL2)
 * Mendukung RBAC (Admin & User), Hashing Bcrypt, Reset Password SMTP Sekali Pakai,
 * Upload Foto Profil Validasi <= 2MB (JPG/JPEG/PNG), Verifikasi Membership Rp2.000.000/thn,
 * dan Proxy API Saham Global dengan Fallback Data Simulasi Berlabel.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const stockRoutes = require('./routes/stockRoutes');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/api/stocks', stockRoutes);

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ksi_fit_db',
  waitForConnections: true,
  connectionLimit: 10
});

// Rate Limiter khusus Reset Password (mencegah penyalahgunaan)
const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: { error: 'Terlalu banyak permintaan reset password. Silakan coba lagi dalam 15 menit.' }
});

// Konfigurasi Upload Foto Profil (Maks 2 MB, hanya JPG/JPEG/PNG)
const uploadAvatar = multer({
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Format file tidak didukung. Gunakan JPG, JPEG, atau PNG maksimal 2 MB.'));
    }
    cb(null, true);
  }
});

// Middleware Autentikasi & RBAC
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Akses ditolak. Token tidak ditemukan.' });
  }
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET || 'ksi_fit_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Sesi tidak valid atau telah berakhir.' });
  }
}

function requireRole(roleKey) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== roleKey) {
      return res.status(403).json({ error: 'Akses ditolak: Anda tidak memiliki hak akses untuk fitur ini.' });
    }
    next();
  };
}

// Konfigurasi SMTP Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// 1. Registrasi Pengguna (Wajib pilih level: Beginner, Intermediate, Advanced; tidak bisa daftar Admin)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { full_name, username, email, password, confirm_password, phone, level } = req.body;
    if (!full_name || !username || !email || !password || !level) {
      return res.status(400).json({ error: 'Semua kolom wajib harus diisi.' });
    }
    if (password !== confirm_password) {
      return res.status(400).json({ error: 'Konfirmasi password tidak cocok.' });
    }
    const validLevels = { Beginner: 1, Intermediate: 2, Advanced: 3 };
    if (!validLevels[level]) {
      return res.status(400).json({ error: 'Pilih level kemampuan yang valid (Beginner, Intermediate, Advanced).' });
    }
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username atau email sudah digunakan.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (role_id, level_id, full_name, username, email, password_hash, phone) VALUES (2, ?, ?, ?, ?, ?, ?)',
      [validLevels[level], full_name, username, email, passwordHash, phone || null]
    );
    await pool.query('INSERT INTO user_profiles (user_id) VALUES (?)', [result.insertId]);
    await pool.query('INSERT INTO memberships (user_id, status) VALUES (?, "Belum Berlangganan")', [result.insertId]);
    res.status(201).json({ message: 'Registrasi berhasil.', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
});

// 2. Pembuatan Akun Admin melalui Mekanisme Khusus (Secret Provisioning Endpoint)
app.post('/api/auth/provision-admin', async (req, res) => {
  try {
    const { provision_secret, full_name, username, email, password } = req.body;
    if (provision_secret !== (process.env.ADMIN_PROVISION_SECRET || 'KSIFIT-ADMIN-2026')) {
      return res.status(403).json({ error: 'Kode otorisasi pembuatan Admin tidak valid.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (role_id, level_id, full_name, username, email, password_hash) VALUES (1, 3, ?, ?, ?, ?)',
      [full_name, username, email, passwordHash]
    );
    await pool.query('INSERT INTO user_profiles (user_id) VALUES (?)', [result.insertId]);
    res.status(201).json({ message: 'Akun Administrator berhasil dibuat.', adminId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Gagal membuat akun Admin.' });
  }
});

// 3. Forgot Password (Token acak, sekali pakai, kedaluwarsa 15 menit, respons netral)
app.post('/api/auth/forgot-password', resetLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    const neutralMessage = 'Jika email terdaftar di sistem kami, instruksi dan kode verifikasi pemulihan password telah dikirimkan.';
    const [users] = await pool.query('SELECT id, full_name, email FROM users WHERE email = ? LIMIT 1', [email]);
    if (users.length === 0) {
      return res.json({ message: neutralMessage });
    }
    const user = users[0];
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token_hash, verification_code, expires_at, request_ip) VALUES (?, ?, ?, ?, ?)',
      [user.id, tokenHash, verificationCode, expiresAt, req.ip]
    );

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'no-reply@ksifit.id',
        to: user.email,
        subject: 'Pemulihan Password Akun KSI-FIT',
        html: `<p>Halo ${user.full_name},</p><p>Kode verifikasi pemulihan password Anda: <b>${verificationCode}</b> (Berlaku 15 menit, hanya untuk 1 kali penggunaan).</p>`
      });
    }
    res.json({ message: neutralMessage });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memproses permintaan.' });
  }
});

// 4. Reset Password dengan Token Sekali Pakai
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, verification_code, new_password, confirm_password } = req.body;
    if (new_password !== confirm_password) {
      return res.status(400).json({ error: 'Konfirmasi password baru tidak cocok.' });
    }
    const [rows] = await pool.query(
      `SELECT prt.id, prt.user_id, prt.expires_at, prt.used_at
       FROM password_reset_tokens prt
       JOIN users u ON u.id = prt.user_id
       WHERE u.email = ? AND prt.verification_code = ?
       ORDER BY prt.created_at DESC LIMIT 1`,
      [email, verification_code]
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Kode verifikasi tidak valid.' });
    }
    const tokenRow = rows[0];
    if (tokenRow.used_at) {
      return res.status(400).json({ error: 'Kode reset ini sudah pernah digunakan dan tidak berlaku lagi.' });
    }
    if (new Date() > new Date(tokenRow.expires_at)) {
      return res.status(400).json({ error: 'Kode atau tautan pemulihan sudah kedaluwarsa. Silakan ajukan ulang.' });
    }
    const newHash = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, tokenRow.user_id]);
    await pool.query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?', [tokenRow.id]);
    res.json({ message: 'Password berhasil diperbarui. Silakan login dengan password baru Anda.' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengatur ulang password.' });
  }
});

// 5. Proteksi Link Zoom Eksklusif Berdasarkan Status Membership Aktif
app.get('/api/classes/:id/zoom-access', authenticate, async (req, res) => {
  try {
    const [classes] = await pool.query('SELECT * FROM online_classes WHERE id = ?', [req.params.id]);
    if (classes.length === 0) return res.status(404).json({ error: 'Kelas tidak ditemukan.' });
    const cls = classes[0];
    if (cls.is_exclusive && req.user.role !== 'admin') {
      const [memberships] = await pool.query(
        'SELECT status, end_date FROM memberships WHERE user_id = ? AND status = "Aktif" AND end_date >= CURDATE()',
        [req.user.id]
      );
      if (memberships.length === 0) {
        return res.status(403).json({
          error: 'Kelas ini khusus anggota Membership Eksklusif Aktif (Rp2.000.000/tahun). Silakan aktifkan membership terlebih dahulu.'
        });
      }
    }
    res.json({ zoom_link: cls.zoom_link, zoom_meeting_id: cls.zoom_meeting_id, zoom_passcode: cls.zoom_passcode });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memeriksa hak akses kelas.' });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`KSI-FIT Server running on port ${PORT}`));
