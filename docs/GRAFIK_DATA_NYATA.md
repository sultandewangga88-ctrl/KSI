# Grafik Saham Data Nyata (Netlify Function + Twelve Data)

Grafik di halaman Analisis Saham sekarang mengambil data dari **Twelve Data** lewat fungsi `frontend/netlify/functions/stock-history.js`.
API key disimpan di Netlify, tidak pernah ada di frontend/GitHub.

## Pasang
1. Daftar di twelvedata.com dan ambil API key (jangan dibagikan atau di-commit).
2. Netlify > Project configuration > Environment variables > tambah `TWELVE_DATA_API_KEY` = key tadi.
3. Deploy ulang (push ke GitHub). Netlify membaca `frontend/netlify.toml` dan menjalankan fungsi otomatis.
4. Tes lokal: di folder `frontend` jalankan `npx netlify dev` (dengan variabel di file `.env` lokal, jangan di-commit).

## Cakupan (penting)
- Paket gratis Twelve Data umumnya hanya mencakup pasar AS (NYSE, NASDAQ). Bursa lain (IDX, LSE, TSE, HKEX, SSE) butuh paket berbayar. Cek https://twelvedata.com/pricing.
- Bursa yang tidak tercakup otomatis memakai grafik SIMULASI, dan labelnya tertulis jelas di bawah grafik.
- Kode bursa di `EXCHANGES` (mis. TSE -> JPX) diverifikasi di https://twelvedata.com/exchanges.
- Data dapat tertunda sesuai paket. Label menyebutkan waktu pengambilan.
- Paket gratis dibatasi 8 permintaan/menit dan 800/hari. Fungsi menyimpan cache 1-60 menit.

## Yang masih simulasi
Kartu harga, Open/High/Low/Volume, rekomendasi Buy/Hold/Sell, dan analisis fundamental/teknikal masih data demo berlabel. Hanya grafik candle/garis, volume, SMA20, EMA50, dan RSI14 yang memakai data nyata.
