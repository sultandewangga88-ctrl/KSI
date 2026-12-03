const pool = require('../config/database');

exports.getZoomLinkProtected = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM online_classes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Kelas Zoom tidak ditemukan.' });
    const cls = rows[0];

    if (cls.is_exclusive && req.user.role !== 'admin') {
      const [mem] = await pool.query(
        'SELECT status FROM memberships WHERE user_id = ? AND status = "Aktif" AND end_date >= CURDATE()',
        [req.user.id]
      );
      if (mem.length === 0) {
        return res.status(403).json({
          error: 'Link Zoom kelas eksklusif hanya dapat diakses oleh anggota Membership Aktif (Rp2.000.000/tahun).'
        });
      }
    }
    return res.json({ zoom_link: cls.zoom_link, meeting_id: cls.zoom_meeting_id, passcode: cls.zoom_passcode, recording_url: cls.recording_url });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memverifikasi akses kelas Zoom.' });
  }
};
