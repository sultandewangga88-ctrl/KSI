const pool = require('../config/database');

exports.submitPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { payment_method, sender_account_name, reference_number } = req.body;
    const proofUrl = req.file ? `/uploads/payments/${req.file.filename}` : null;
    const invoice = `INV-KSIFIT-${Date.now()}`;

    const [mRows] = await pool.query('SELECT id FROM memberships WHERE user_id = ?', [userId]);
    const membershipId = mRows[0].id;

    // Set status Menunggu Pembayaran (tidak langsung aktif sebelum verifikasi Admin)
    await pool.query('UPDATE memberships SET status = "Menunggu Pembayaran" WHERE id = ?', [membershipId]);
    const [mtRes] = await pool.query(
      'INSERT INTO membership_transactions (membership_id, user_id, invoice_number, amount, status) VALUES (?, ?, ?, 2000000, "Menunggu Verifikasi Admin")',
      [membershipId, userId, invoice]
    );
    await pool.query(
      'INSERT INTO payment_transactions (membership_transaction_id, user_id, payment_method, sender_account_name, reference_number, proof_image_url, amount_paid, payment_status) VALUES (?, ?, ?, ?, ?, ?, 2000000, "Pending")',
      [mtRes.insertId, userId, payment_method, sender_account_name, reference_number, proofUrl]
    );
    res.status(201).json({ message: 'Bukti pembayaran berhasil dikirim dan menunggu verifikasi Admin.', invoice });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengirim pembayaran membership.' });
  }
};

exports.verifyPaymentByAdmin = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const { approved, notes } = req.body;
    const [rows] = await pool.query('SELECT * FROM membership_transactions WHERE id = ?', [transactionId]);
    if (rows.length === 0) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
    const tx = rows[0];

    if (approved) {
      await pool.query(
        'UPDATE memberships SET status = "Aktif", start_date = CURDATE(), end_date = DATE_ADD(CURDATE(), INTERVAL 1 YEAR) WHERE id = ?',
        [tx.membership_id]
      );
      await pool.query('UPDATE membership_transactions SET status = "Berhasil", verified_at = NOW(), verified_by = ? WHERE id = ?', [req.user.id, tx.id]);
      await pool.query('UPDATE payment_transactions SET payment_status = "Verified", verification_notes = ? WHERE membership_transaction_id = ?', [notes || 'Diverifikasi Admin', tx.id]);
      return res.json({ message: 'Membership berhasil diaktifkan selama 1 tahun.' });
    } else {
      await pool.query('UPDATE memberships SET status = "Dibatalkan" WHERE id = ?', [tx.membership_id]);
      await pool.query('UPDATE membership_transactions SET status = "Ditolak", verified_at = NOW(), verified_by = ? WHERE id = ?', [req.user.id, tx.id]);
      return res.json({ message: 'Pembayaran ditolak.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Gagal memverifikasi pembayaran.' });
  }
};
