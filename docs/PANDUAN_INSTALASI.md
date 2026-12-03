# Panduan Instalasi & Menjalankan Website KSI-FIT

## 1. Menjalankan Langsung Tanpa Server (Mode Mandiri SPA)
Buka file `frontend/index.html` langsung di browser (Chrome / Edge / Firefox) atau jalankan dengan Live Server di VS Code. Seluruh 31 fitur dan database simulasi sudah langsung berjalan.

## 2. Menjalankan Full-Stack (Node.js + Express + MySQL/MariaDB)
1. Impor skema database (30 tabel) dan data awal:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/seed_demo_data.sql
   mysql -u root -p < database/admin_provision.sql
   ```
2. Masuk ke folder `backend/`, salin `.env.example` menjadi `.env`, lalu instal paket:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm start
   ```
3. Buka `http://localhost:5000` di browser Anda.
