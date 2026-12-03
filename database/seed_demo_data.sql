-- ============================================================================
-- SEED DATA AWAL KSI-FIT (7 BURSA GLOBAL, SAHAM, MENTOR, PELATIHAN, KELAS ZOOM)
-- ============================================================================
USE ksi_fit_db;

INSERT INTO stock_exchanges (id, code, name, country, currency, timezone) VALUES
(1, 'IDX', 'Bursa Efek Indonesia (IDX)', 'Indonesia', 'IDR', 'Asia/Jakarta'),
(2, 'NYSE', 'New York Stock Exchange (NYSE)', 'Amerika Serikat', 'USD', 'America/New_York'),
(3, 'NASDAQ', 'NASDAQ Stock Market', 'Amerika Serikat', 'USD', 'America/New_York'),
(4, 'LSE', 'London Stock Exchange (LSE)', 'Inggris', 'GBP', 'Europe/London'),
(5, 'TSE', 'Tokyo Stock Exchange (TSE)', 'Jepang', 'JPY', 'Asia/Tokyo'),
(6, 'HKEX', 'Hong Kong Stock Exchange (HKEX)', 'Hong Kong', 'HKD', 'Asia/Hong_Kong'),
(7, 'SSE', 'Shanghai Stock Exchange (SSE)', 'Tiongkok', 'CNY', 'Asia/Shanghai');

INSERT INTO news_categories (id, slug, name, description) VALUES
(1, 'saham-indonesia', 'Saham Indonesia', 'Berita emiten Bursa Efek Indonesia (IDX)'),
(2, 'saham-global', 'Saham Global', 'Berita bursa AS, Eropa, dan Asia'),
(3, 'ekonomi-global', 'Ekonomi Global', 'Kebijakan suku bunga, inflasi, dan makroekonomi'),
(4, 'pasar-modal', 'Pasar Modal', 'Regulasi dan perkembangan bursa efek'),
(5, 'keuangan-investasi', 'Keuangan & Investasi', 'Edukasi perencanaan keuangan dan portofolio');

INSERT INTO mentors (id, full_name, title_role, specialization, bio, experience_years) VALUES
(1, 'Dr. Hendra Kusuma, S.E., M.M., CSA', 'Lead Fundamental Analyst & Pembina KSI', 'Analisis Fundamental & Valuasi Saham', 'Praktisi pasar modal bersertifikat CSA dengan fokus valuasi perbankan dan makroekonomi.', 12),
(2, 'Rizky Pratama, S.E., CTA', 'Senior Technical Strategist', 'Analisis Teknikal, Candlestick & Price Action', 'Trader profesional dan edukator analisis teknikal multi-timeframe.', 8),
(3, 'Clara Wijaya, S.Ak., M.Sc., CFA', 'Global Equity Portfolio Manager', 'Saham Global (NYSE/NASDAQ) & Manajemen Portofolio', 'Analis ekuitas internasional dan pemegang sertifikasi CFA.', 9);
