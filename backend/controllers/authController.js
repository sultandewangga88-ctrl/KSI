const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/database');
const { sendPasswordResetEmail } = require('../services/emailService');

const LEVEL_MAP = { Beginner: 1, Intermediate: 2, Advanced: 3 };

exports.register = async (req, res) => {
  try {
    const { full_name, username, email, password, confirm_password, phone, level } = req.body;
    if (!full_name || !username || !email || !password || !level) {
      return res.status(400).json({ error: 'Nama lengkap, username, email, password, dan level wajib diisi.' });
    }
    if (password !== confirm_password) {
      return res.status(400).json({ error: 'Konfirmasi password tidak cocok.' });
    }
    if (!LEVEL_MAP[level]) {
      return res.status(400).json({ error: 'Level wajib dipilih: Beginner, Intermediate, atau Advanced.' });
    }
    const [dup] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (dup.length > 0) {
      return res.status(409).json({ error: 'Username atau email sudah terdaftar.' });
    }
    const hash = await bcrypt.hash(password, 12);
    // Role 2 = User (Tidak boleh mendaftar sebagai Admin lewat form biasa)
    const [result] = await pool.query(
      'INSERT INTO users (role_id, level_id, full_name, username, email, password_hash, phone) VALUES (2, ?, ?, ?, ?, ?, ?)',
      [LEVEL_MAP[level], full_name, username, email, hash, phone || null]
    );
    await pool.query('INSERT INTO user_profiles (user_id) VALUES (?)', [result.insertId]);
    await pool.query('INSERT INTO memberships (user_id, status) VALUES (?, "Belum Berlangganan")', [result.insertId]);
    return res.status(201).json({ message: 'Registrasi berhasil.', userId: result.insertId, level });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memproses registrasi.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const [rows] = await pool.query(
      `SELECT u.*, r.role_key AS role, el.level_key AS level
       FROM users u
       JOIN roles r ON r.id = u.role_id
       JOIN experience_levels el ON el.id = u.level_id
       WHERE u.email = ? OR u.username = ? LIMIT 1`,
      [identifier, identifier]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Email/Username atau password salah.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Email/Username atau password salah.' });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role, level: user.level, email: user.email },
      process.env.JWT_SECRET || 'ksi_fit_secret_2026',
      { expiresIn: '7d' }
    );
    return res.json({ token, user: { id: user.id, fullName: user.full_name, username: user.username, email: user.email, role: user.role, level: user.level } });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal melakukan login.' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const neutralMsg = 'Jika email terdaftar, tautan dan kode verifikasi pemulihan password telah dikirimkan.';
    const [rows] = await pool.query('SELECT id, full_name, email FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length === 0) {
      return res.json({ message: neutralMsg });
    }
    const user = rows[0];
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token_hash, verification_code, expires_at, request_ip) VALUES (?, ?, ?, ?, ?)',
      [user.id, tokenHash, verificationCode, expiresAt, req.ip]
    );
    await sendPasswordResetEmail(user.email, user.full_name, verificationCode);
    return res.json({ message: neutralMsg });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memproses permintaan lupa password.' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, verification_code, new_password, confirm_password } = req.body;
    if (new_password !== confirm_password) {
      return res.status(400).json({ error: 'Konfirmasi password baru tidak cocok.' });
    }
    const [rows] = await pool.query(
      `SELECT prt.* FROM password_reset_tokens prt
       JOIN users u ON u.id = prt.user_id
       WHERE u.email = ? AND prt.verification_code = ?
       ORDER BY prt.created_at DESC LIMIT 1`,
      [email, verification_code]
    );
    if (rows.length === 0) return res.status(400).json({ error: 'Kode verifikasi tidak valid.' });
    const tokenRecord = rows[0];
    if (tokenRecord.used_at) return res.status(400).json({ error: 'Token reset sudah pernah digunakan.' });
    if (new Date() > new Date(tokenRecord.expires_at)) {
      return res.status(400).json({ error: 'Kode atau tautan pemulihan sudah kedaluwarsa.' });
    }
    const newHash = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, tokenRecord.user_id]);
    await pool.query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?', [tokenRecord.id]);
    return res.json({ message: 'Password baru berhasil disimpan. Silakan login kembali.' });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal mereset password.' });
  }
};
