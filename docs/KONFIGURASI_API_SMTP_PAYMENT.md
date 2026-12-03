# Panduan Konfigurasi API Saham, SMTP Email & Payment Gateway

## 1. API Harga Saham Global & Berita
- Variabel di `backend/.env`:
  - `FINNHUB_API_KEY`: Untuk data saham AS & Global.
  - `ALPHAVANTAGE_API_KEY`: Untuk riwayat OHLCV harian/mingguan/bulanan.
  - `NEWS_API_KEY`: Untuk berita ekonomi global.
- Apabila belum diisi, sistem otomatis menggunakan data demo dengan label eksplisit **`DATA SIMULASI (DEMO - DELAYED)`**.

## 2. Konfigurasi SMTP untuk Fitur Lupa Password
- Isi `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER`, dan `SMTP_PASS` (App Password 16 karakter).
- Setiap token reset password memiliki masa berlaku **15 menit** dan hanya dapat dipakai **1 kali**.

## 3. Payment Gateway & Verifikasi Manual Membership (Rp2.000.000/Tahun)
- Secara default menggunakan `PAYMENT_MODE=MANUAL_ADMIN_VERIFICATION` sehingga klik tombol bayar hanya mengubah status menjadi **`Menunggu Pembayaran`**, dan baru menjadi **`Aktif`** selama 1 tahun setelah diverifikasi oleh Admin.
