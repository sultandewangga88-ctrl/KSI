const bcrypt = require('bcrypt');
const pool = require('../config/database');

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, gender, birth_place, birth_date, address, city, postal_code, risk_profile, investment_goal, preferred_sectors, investment_capital } = req.body;
    await pool.query('UPDATE users SET full_name = ? WHERE id = ?', [full_name, userId]);
    await pool.query(
      `UPDATE user_profiles
       SET gender = ?, birth_place = ?, birth_date = ?, address = ?, city = ?, postal_code = ?,
           risk_profile = ?, investment_goal = ?, preferred_sectors = ?, investment_capital = ?
       WHERE user_id = ?`,
      [gender, birth_place, birth_date, address, city, postal_code, risk_profile, investment_goal, preferred_sectors, investment_capital || 0, userId]
    );
    res.json({ message: 'Profil pengguna berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memperbarui profil.' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { old_password, new_password, confirm_password } = req.body;
    if (new_password !== confirm_password) {
      return res.status(400).json({ error: 'Konfirmasi password baru tidak sesuai.' });
    }
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const valid = await bcrypt.compare(old_password, rows[0].password_hash);
    if (!valid) return res.status(400).json({ error: 'Password lama salah.' });

    const newHash = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
    res.json({ message: 'Password berhasil diubah.' });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengubah password.' });
  }
};
