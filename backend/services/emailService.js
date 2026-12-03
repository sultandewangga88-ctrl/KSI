const transporter = require('../config/smtp');

async function sendPasswordResetEmail(toEmail, fullName, verificationCode) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return { simulated: true, code: verificationCode };
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || '"KSI-FIT Security" <no-reply@ksifit-unika.ac.id>',
    to: toEmail,
    subject: '[KSI-FIT] Kode Verifikasi Pemulihan Password Anda',
    html: `
      <div style="font-family: Arial, sans-serif; border: 2px solid #DC2626; border-radius: 12px; padding: 24px;">
        <h2 style="color: #DC2626; margin-top: 0;">Pemulihan Password Akun KSI-FIT</h2>
        <p>Halo <strong>${fullName}</strong>,</p>
        <p>Gunakan kode verifikasi sekali pakai berikut untuk mengatur ulang password Anda:</p>
        <div style="background: #FEF2F2; border: 1px solid #DC2626; padding: 12px 20px; font-size: 22px; font-weight: bold; color: #DC2626; display: inline-block; border-radius: 8px;">
          ${verificationCode}
        </div>
        <p style="font-size: 12px; color: #6B7280; margin-top: 16px;">
          Kode ini hanya berlaku selama <strong>15 menit</strong> dan hanya dapat digunakan <strong>satu kali</strong>.
          Kami tidak pernah mengirimkan password lama atau baru dalam bentuk teks biasa.
        </p>
      </div>
    `
  });
  return { simulated: false };
}

module.exports = { sendPasswordResetEmail };
