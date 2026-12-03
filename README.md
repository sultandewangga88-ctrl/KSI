# KSI-FIT — Platform Pemantauan Saham Global, Analisis & Pelatihan Investasi

**KSI-FIT** (*Kelompok Studi Investasi - Financial & Investment Training*) adalah aplikasi web full-stack modern bertema **Merah (`#DC2626`) & Putih (`#FFFFFF`)** dengan identitas visual resmi **Kelompok Studi Investasi (KSI) Fakultas Ekonomi dan Bisnis Universitas Katolik Soegijapranata**.

---

## 1. Struktur Folder Project

```text
ksi_fit_fullstack/
├── README.md                      # Dokumentasi instalasi, konfigurasi API/SMTP/Payment, & panduan uji
├── database/
│   └── schema.sql                 # Skema database MySQL/MariaDB (30 tabel berelasi + seed data)
├── backend/
│   ├── .env.example               # Template environment variables (DB, JWT, API Saham, SMTP, OAuth, Payment)
│   ├── package.json               # Dependensi Node.js (Express, MySQL2, Bcrypt, JWT, Multer, Nodemailer)
│   └── server.js                  # REST API Backend dengan RBAC, Auth, Reset Password, & Proteksi Zoom
└── frontend/
    └── index.html                 # Aplikasi Frontend SPA Interaktif Terintegrasi
```

---

## 2. Panduan Instalasi & Cara Menjalankan Website

### A. Menjalankan Langsung secara Interaktif (Mode Mandiri / Browser SPA)
File aplikasi utama (`ksi_fit.html` / `frontend/index.html`) telah dilengkapi dengan **In-Browser Relational State Engine** (menggunakan penyimpanan persisten `localStorage` terenkapsulasi beserta data awal lengkap) sehingga seluruh 31 fitur User dan 14 menu CRUD Admin dapat langsung dijalankan dan diuji tanpa memerlukan instalasi server tambahan.

### B. Menjalankan dengan Backend Node.js + Database MySQL/MariaDB
1. **Persiapan Database MySQL / MariaDB**:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Instalasi Dependensi Backend**:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   ```
3. **Menjalankan Server**:
   ```bash
   npm start
   # Server berjalan di http://localhost:5000
   ```

---

## 3. Akun Demo (Admin & User)

Anda dapat masuk menggunakan tombol **Quick Login Demo** di halaman Login atau mengetikkan kredensial berikut:

| Role | Level Kemampuan | Username | Email | Password | Status Membership |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | Advanced | `admin` | `admin@ksifit.id` | `AdminKSI#2026` | Akses Penuh Administrator |
| **User (Member Aktif)** | Intermediate | `budi_investor` | `budi@ksifit.id` | `UserKSI#2026` | **Aktif** (Bebas akses Zoom Eksklusif) |
| **User (Non-Member)** | Beginner | `siti_pemula` | `siti@ksifit.id` | `UserKSI#2026` | **Belum Berlangganan** (Zoom Eksklusif Terkunci) |
| **User (Pending Bayar)** | Advanced | `andi_pro` | `andi@ksifit.id` | `UserKSI#2026` | **Menunggu Pembayaran** (Siap diverifikasi Admin) |

---

## 4. Cara Membuat Akun Admin Baru (Mekanisme Khusus)

Sesuai ketentuan keamanan RBAC, halaman registrasi publik **tidak mengizinkan** pengguna mendaftar sebagai Admin. Akun Admin hanya dapat dibuat melalui dua mekanisme khusus:
1. **Melalui Modal/Endpoint Otorisasi Khusus Admin (`Admin Provisioning Key`)**:
   - Pada halaman Login/Registrasi, klik tombol **"Provisioning Admin Khusus"** lalu masukkan kode otorisasi rahasia: `KSIFIT-ADMIN-2026` (atau melalui endpoint `POST /api/auth/provision-admin`).
2. **Melalui Dashboard Admin -> Menu Manajemen Pengguna**:
   - Login sebagai Admin, buka menu **Manajemen Pengguna**, lalu klik **"+ Tambah Pengguna / Admin"** dan pilih role `admin`.

---

## 5. Informasi Database (30 Tabel Terintegrasi)

File `database/schema.sql` mencakup 30 tabel berelasi dengan *Foreign Key Constraints*:
1. `roles` (`admin`, `user`)
2. `experience_levels` (`Beginner`, `Intermediate`, `Advanced`)
3. `users` (Data akun, hash password, role_id, level_id)
4. `user_profiles` (Foto profil, jenis kelamin, tempat lahir, tanggal lahir, alamat, profil risiko, modal)
5. `password_reset_tokens` (Token hash SHA-256 sekali pakai, masa berlaku 15 menit)
6. `news_categories` (Kategori berita pasar modal & ekonomi)
7. `news` (Berita dengan sumber jelas & flag simulasi/demo)
8. `stock_exchanges` (7 Bursa Global: `IDX`, `NYSE`, `NASDAQ`, `LSE`, `TSE`, `HKEX`, `SSE`)
9. `stocks` (Data saham global, harga terakhir, Open, High, Low, Prev Close, Volume)
10. `stock_price_history` (Riwayat OHLCV untuk periode `1D`, `1W`, `1M`, `3M`, `6M`, `1Y`, `5Y`, `ALL`)
11. `stock_analyses` (Analisis fundamental, teknikal, tingkat risiko, & rekomendasi `Buy`/`Hold`/`Sell`)
12. `watchlists` (Daftar pantau saham per pengguna)
13. `mentors` (Data pengajar & analis KSI-FIT)
14. `trainings` (Katalog pelatihan berdasarkan level)
15. `training_modules` (Daftar bab/modul per pelatihan)
16. `training_materials` (Materi PDF & bacaan per modul)
17. `learning_videos` (Video pembelajaran per level & kategori)
18. `video_watch_history` (Progress menonton % dan posisi waktu terakhir per pengguna)
19. `online_classes` (Jadwal kelas Zoom: tanggal, jam mulai-selesai WIB, durasi, kuota, link Zoom, status eksklusif)
20. `class_registrations` (Pendaftaran kelas Zoom oleh pengguna)
21. `quizzes` (Kuis per pelatihan & tes evaluasi kenaikan level)
22. `quiz_questions` (Pertanyaan pilihan ganda)
23. `quiz_answers` (Opsi jawaban A/B/C/D & kunci jawaban)
24. `user_training_progress` (Persentase penyelesaian pelatihan & kode sertifikat)
25. `quiz_results` (Skor kuis, jawaban detail, dan kelulusan)
26. `memberships` (Status membership Rp2.000.000/tahun, tanggal mulai & berakhir)
27. `membership_transactions` (Invoice transaksi langganan tahunan)
28. `payment_transactions` (Bukti pembayaran, metode bayar, nomor referensi, status verifikasi admin)
29. `call_center_messages` (Pesan bantuan 7 kategori, status `Pending`/`Diproses`/`Selesai`, & balasan Admin)
30. `user_activity_logs` (Riwayat pencarian saham, analisis dilihat, pelatihan, dan aktivitas akun)

---

## 6. Panduan Konfigurasi API Saham, SMTP Email & Payment Gateway

### A. Konfigurasi API Saham Global & Berita
- Buka file `backend/.env` (atau menu **Profil Admin -> Konfigurasi Sistem & API** di Dashboard Admin).
- Masukkan `FINNHUB_API_KEY` atau `ALPHAVANTAGE_API_KEY` serta `NEWS_API_KEY`.
- Apabila API Key belum diisi, sistem secara otomatis menampilkan **Data Simulasi / Demo** dengan badge **`DATA SIMULASI (DEMO)`** yang jelas beserta waktu pembaruan data agar pengguna tidak tertipu oleh klaim real-time palsu.

### B. Konfigurasi SMTP untuk Fitur Lupa Password
- Isi variabel `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, dan `SMTP_PASS` (gunakan *App Password* 16 digit jika menggunakan Gmail).
- Pada mode interaktif browser, setiap permintaan **Lupa Password** langsung men-generate kode OTP 6 digit & token acak (berlaku 15 menit, hanya bisa dipakai 1 kali) dan menampilkannya pada **Kotak Masuk Simulasi SMTP** di layar agar Anda dapat langsung menguji seluruh 9 langkah pemulihan password.

### C. Konfigurasi Payment Gateway & Verifikasi Manual Membership (Rp2.000.000/Tahun)
- Secara default menggunakan mode `MANUAL_ADMIN_VERIFICATION` yang aman: ketika pengguna mengajukan pembayaran Rp2.000.000/tahun dan mengunggah bukti bayar, status menjadi **`Menunggu Pembayaran`**.
- Membership **baru aktif selama 1 tahun** setelah Admin memverifikasi bukti pembayaran pada menu **Manajemen Pembayaran & Transaksi**.
- Untuk mengaktifkan payment gateway otomatis (Midtrans Snap), isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` pada `.env`.

---

## 7. Panduan Pengujian Setiap Fitur (Checklist QA)

1. **Uji Registrasi, Login & Logout**:
   - Klik **Daftar / Register**, buat akun baru dengan memilih level `Beginner`, `Intermediate`, atau `Advanced`. Pastikan username/email kembar ditolak.
   - Uji tombol **Login dengan Google** dan tombol **Logout**.
2. **Uji Lupa Password (9 Langkah)**:
   - Di halaman Login, klik **"Lupa Password?"**, masukkan `budi@ksifit.id`.
   - Salin kode verifikasi 6 digit dari kotak notifikasi simulasi SMTP di layar, verifikasi kode, masukkan password baru, lalu login menggunakan password baru tersebut. Coba gunakan kode yang sama dua kali untuk memastikan token ditolak karena sudah terpakai.
3. **Uji Pencarian Saham Global, Grafik Candlestick & Watchlist**:
   - Buka menu **Analisis Saham**, filter berdasarkan bursa (`IDX`, `NYSE`, `NASDAQ`, `LSE`, `TSE`, `HKEX`, `SSE`), negara, atau sektor.
   - Klik salah satu saham (misal `BBCA.JK` atau `NVDA`) untuk membuka **Detail Saham**: ganti periode grafik (`1D`, `1W`, `1M`, `3M`, `6M`, `1Y`, `5Y`, `ALL`), ganti mode **Candlestick** / **Garis Harga**, aktifkan indikator **SMA 20 / EMA 50 / RSI 14**, dan klik **+ Watchlist**.
4. **Uji Pelatihan, Video Pembelajaran, Kuis & Evaluasi Level**:
   - Buka menu **Pelatihan**, tonton video pembelajaran, geser progress video (tersimpan otomatis), baca materi PDF, lalu kerjakan **Kuis Evaluasi** hingga melihat skor, pembahasan jawaban, dan **Sertifikat Penyelesaian**.
5. **Uji Kelas Online Zoom & Pembatasan Kelas Eksklusif**:
   - Login sebagai `siti_pemula` (Non-Member), buka **Kelas Online**: perhatikan kelas bertanda **Eksklusif Member** menampilkan tanggal & jam dengan jelas tetapi mengunci Link Zoom.
   - Login sebagai `budi_investor` (Member Aktif): Link Zoom dan rekaman kelas eksklusif terbuka penuh.
6. **Uji Pembayaran Membership Rp2.000.000/Tahun & Verifikasi Admin**:
   - Login sebagai `siti_pemula`, buka menu **Membership**, klik **Berlangganan Sekarang (Rp2.000.000/tahun)**, isi form & unggah bukti pembayaran. Status berubah menjadi **`Menunggu Pembayaran`**.
   - Login sebagai `admin`, buka **Dashboard Admin -> Manajemen Pembayaran dan Transaksi**, klik **Verifikasi & Aktifkan**. Kembalilah ke akun `siti_pemula` dan pastikan status membership kini **Aktif** selama 1 tahun.
7. **Uji Upload Foto Profil (Maks 2 MB) & Tempat/Tanggal Lahir**:
   - Buka menu **Profil Pengguna**, unggah foto JPG/PNG (`<= 2 MB`), lihat preview, simpan perubahan Tempat Lahir & Tanggal Lahir, uji fitur **Ubah Password**, dan periksa ke-8 tab **Riwayat Aktivitas**.
8. **Uji Call Center & WhatsApp Resmi (`+62 856-4033-1830`)**:
   - Buka menu **Call Center**, kirim pertanyaan baru, klik tombol **Chat WhatsApp Resmi (`+62 856-4033-1830`)**, lalu login sebagai Admin untuk membalas dan mengubah status tiket menjadi `Diproses` / `Selesai`.
