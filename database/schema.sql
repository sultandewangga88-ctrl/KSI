-- ============================================================================
-- KSI-FIT (Kelompok Studi Investasi - Financial & Investment Training)
-- Database Schema for MySQL 8.0+ / MariaDB 10.6+
-- Covers all 29 required relational tables with Foreign Keys & Seed Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ksi_fit_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ksi_fit_db;

-- 1. roles
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_key VARCHAR(30) NOT NULL UNIQUE, -- 'admin', 'user'
    role_name VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. experience_levels (user_levels)
CREATE TABLE experience_levels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    level_key VARCHAR(30) NOT NULL UNIQUE, -- 'Beginner', 'Intermediate', 'Advanced'
    level_name VARCHAR(60) NOT NULL,
    min_score_threshold INT DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    level_id INT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30) DEFAULT NULL,
    google_id VARCHAR(120) DEFAULT NULL UNIQUE,
    is_active TINYINT(1) DEFAULT 1,
    last_login_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_users_level FOREIGN KEY (level_id) REFERENCES experience_levels(id)
) ENGINE=InnoDB;

-- 4. user_profiles
CREATE TABLE user_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    avatar_url VARCHAR(255) DEFAULT NULL,
    gender ENUM('Laki-laki', 'Perempuan', 'Lainnya') DEFAULT NULL,
    birth_place VARCHAR(100) DEFAULT NULL,
    birth_date DATE DEFAULT NULL,
    address TEXT DEFAULT NULL,
    city VARCHAR(100) DEFAULT NULL,
    postal_code VARCHAR(20) DEFAULT NULL,
    investment_experience VARCHAR(120) DEFAULT NULL,
    investment_goal VARCHAR(255) DEFAULT NULL,
    risk_profile ENUM('Rendah', 'Sedang', 'Tinggi') DEFAULT 'Sedang',
    preferred_sectors VARCHAR(255) DEFAULT NULL,
    investment_capital DECIMAL(18,2) DEFAULT NULL,
    notify_email TINYINT(1) DEFAULT 1,
    notify_whatsapp TINYINT(1) DEFAULT 1,
    privacy_public_profile TINYINT(1) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. password_reset_tokens
CREATE TABLE password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    verification_code VARCHAR(12) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME DEFAULT NULL,
    request_ip VARCHAR(45) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. news_categories
CREATE TABLE news_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(60) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255)
) ENGINE=InnoDB;

-- 7. news
CREATE TABLE news (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    author_id INT DEFAULT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    content LONGTEXT NOT NULL,
    thumbnail_url VARCHAR(500) DEFAULT NULL,
    source_name VARCHAR(120) NOT NULL,
    source_url VARCHAR(500) DEFAULT NULL,
    is_demo_data TINYINT(1) DEFAULT 1,
    published_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_news_cat FOREIGN KEY (category_id) REFERENCES news_categories(id),
    CONSTRAINT fk_news_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. stock_exchanges
CREATE TABLE stock_exchanges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE, -- IDX, NYSE, NASDAQ, LSE, TSE, HKEX, SSE
    name VARCHAR(120) NOT NULL,
    country VARCHAR(80) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    timezone VARCHAR(60) NOT NULL
) ENGINE=InnoDB;

-- 9. stocks
CREATE TABLE stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exchange_id INT NOT NULL,
    ticker VARCHAR(20) NOT NULL UNIQUE,
    company_name VARCHAR(150) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    logo_url VARCHAR(500) DEFAULT NULL,
    last_price DECIMAL(18,4) NOT NULL,
    price_change DECIMAL(18,4) NOT NULL,
    change_percent DECIMAL(8,4) NOT NULL,
    open_price DECIMAL(18,4) NOT NULL,
    high_price DECIMAL(18,4) NOT NULL,
    low_price DECIMAL(18,4) NOT NULL,
    prev_close DECIMAL(18,4) NOT NULL,
    volume BIGINT NOT NULL,
    market_cap VARCHAR(60) DEFAULT NULL,
    data_mode ENUM('DEMO_SIMULATION', 'DELAYED_15M', 'REALTIME') DEFAULT 'DEMO_SIMULATION',
    last_updated DATETIME NOT NULL,
    CONSTRAINT fk_stocks_exchange FOREIGN KEY (exchange_id) REFERENCES stock_exchanges(id)
) ENGINE=InnoDB;

-- 10. stock_price_history
CREATE TABLE stock_price_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    timeframe ENUM('1D','1W','1M','3M','6M','1Y','5Y','ALL') DEFAULT '1D',
    recorded_at DATETIME NOT NULL,
    open_price DECIMAL(18,4) NOT NULL,
    high_price DECIMAL(18,4) NOT NULL,
    low_price DECIMAL(18,4) NOT NULL,
    close_price DECIMAL(18,4) NOT NULL,
    volume BIGINT NOT NULL,
    CONSTRAINT fk_history_stock FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. stock_analyses
CREATE TABLE stock_analyses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    analyst_id INT DEFAULT NULL,
    recommendation ENUM('Buy', 'Hold', 'Sell') NOT NULL,
    target_price DECIMAL(18,4) DEFAULT NULL,
    risk_level ENUM('Rendah', 'Sedang', 'Tinggi') NOT NULL,
    summary TEXT NOT NULL,
    fundamental_analysis TEXT NOT NULL,
    technical_analysis TEXT NOT NULL,
    rationale TEXT NOT NULL,
    per_ratio DECIMAL(10,2) DEFAULT NULL,
    pbv_ratio DECIMAL(10,2) DEFAULT NULL,
    roe_percent DECIMAL(10,2) DEFAULT NULL,
    der_ratio DECIMAL(10,2) DEFAULT NULL,
    dividend_yield DECIMAL(10,2) DEFAULT NULL,
    analysis_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_analysis_stock FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
    CONSTRAINT fk_analysis_user FOREIGN KEY (analyst_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 12. watchlists
CREATE TABLE watchlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    stock_id INT NOT NULL,
    notes VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_stock (user_id, stock_id),
    CONSTRAINT fk_watchlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_watchlist_stock FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 13. mentors
CREATE TABLE mentors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    title_role VARCHAR(120) NOT NULL,
    specialization VARCHAR(150) NOT NULL,
    bio TEXT,
    experience_years INT DEFAULT 5,
    avatar_url VARCHAR(500) DEFAULT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 14. trainings
CREATE TABLE trainings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    level_id INT NOT NULL,
    mentor_id INT DEFAULT NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    learning_objectives TEXT NOT NULL,
    estimated_minutes INT NOT NULL DEFAULT 60,
    is_exclusive TINYINT(1) DEFAULT 0,
    is_published TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_training_level FOREIGN KEY (level_id) REFERENCES experience_levels(id),
    CONSTRAINT fk_training_mentor FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 15. training_modules
CREATE TABLE training_modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    training_id INT NOT NULL,
    module_order INT NOT NULL DEFAULT 1,
    title VARCHAR(200) NOT NULL,
    summary TEXT,
    CONSTRAINT fk_module_training FOREIGN KEY (training_id) REFERENCES trainings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 16. training_materials
CREATE TABLE training_materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    module_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    material_type ENUM('PDF', 'ARTICLE', 'SLIDE') DEFAULT 'PDF',
    content_body LONGTEXT,
    file_url VARCHAR(500) DEFAULT NULL,
    estimated_read_minutes INT DEFAULT 15,
    CONSTRAINT fk_material_module FOREIGN KEY (module_id) REFERENCES training_modules(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 17. learning_videos
CREATE TABLE learning_videos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    training_id INT DEFAULT NULL,
    level_id INT NOT NULL,
    mentor_id INT DEFAULT NULL,
    category VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    thumbnail_url VARCHAR(500) DEFAULT NULL,
    video_url VARCHAR(500) NOT NULL,
    duration_seconds INT NOT NULL DEFAULT 600,
    duration_label VARCHAR(20) NOT NULL DEFAULT '10:00',
    is_published TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_video_training FOREIGN KEY (training_id) REFERENCES trainings(id) ON DELETE SET NULL,
    CONSTRAINT fk_video_level FOREIGN KEY (level_id) REFERENCES experience_levels(id),
    CONSTRAINT fk_video_mentor FOREIGN KEY (mentor_id) REFERENCES mentors(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 18. video_watch_history
CREATE TABLE video_watch_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    video_id INT NOT NULL,
    progress_percent INT NOT NULL DEFAULT 0,
    last_position_seconds INT NOT NULL DEFAULT 0,
    is_completed TINYINT(1) DEFAULT 0,
    last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_video (user_id, video_id),
    CONSTRAINT fk_watch_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_watch_video FOREIGN KEY (video_id) REFERENCES learning_videos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 19. online_classes
CREATE TABLE online_classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    level_id INT NOT NULL,
    mentor_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    class_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration_label VARCHAR(50) NOT NULL,
    quota INT NOT NULL DEFAULT 100,
    registered_count INT NOT NULL DEFAULT 0,
    status ENUM('Akan Berlangsung', 'Sedang Berlangsung', 'Selesai', 'Dibatalkan') DEFAULT 'Akan Berlangsung',
    is_exclusive TINYINT(1) DEFAULT 0,
    zoom_link VARCHAR(500) NOT NULL,
    zoom_meeting_id VARCHAR(50) DEFAULT NULL,
    zoom_passcode VARCHAR(50) DEFAULT NULL,
    recording_url VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_class_level FOREIGN KEY (level_id) REFERENCES experience_levels(id),
    CONSTRAINT fk_class_mentor FOREIGN KEY (mentor_id) REFERENCES mentors(id)
) ENGINE=InnoDB;

-- 20. class_registrations
CREATE TABLE class_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT NOT NULL,
    user_id INT NOT NULL,
    registration_status ENUM('Terdaftar', 'Hadir', 'Dibatalkan') DEFAULT 'Terdaftar',
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_class_user (class_id, user_id),
    CONSTRAINT fk_reg_class FOREIGN KEY (class_id) REFERENCES online_classes(id) ON DELETE CASCADE,
    CONSTRAINT fk_reg_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 21. quizzes
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    training_id INT DEFAULT NULL,
    level_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    passing_score INT NOT NULL DEFAULT 70,
    is_level_evaluation TINYINT(1) DEFAULT 0,
    target_upgrade_level VARCHAR(30) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_training FOREIGN KEY (training_id) REFERENCES trainings(id) ON DELETE SET NULL,
    CONSTRAINT fk_quiz_level FOREIGN KEY (level_id) REFERENCES experience_levels(id)
) ENGINE=InnoDB;

-- 22. quiz_questions
CREATE TABLE quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_order INT NOT NULL DEFAULT 1,
    question_text TEXT NOT NULL,
    explanation TEXT NOT NULL,
    CONSTRAINT fk_question_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 23. quiz_answers
CREATE TABLE quiz_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_label CHAR(1) NOT NULL, -- 'A', 'B', 'C', 'D'
    answer_text TEXT NOT NULL,
    is_correct TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_answer_question FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 24. user_training_progress
CREATE TABLE user_training_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    training_id INT NOT NULL,
    progress_percent INT NOT NULL DEFAULT 0,
    status ENUM('Belum Mulai', 'Sedang Dipelajari', 'Selesai') DEFAULT 'Sedang Dipelajari',
    completed_modules_json JSON DEFAULT NULL,
    certificate_code VARCHAR(60) DEFAULT NULL,
    completed_at DATETIME DEFAULT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_training (user_id, training_id),
    CONSTRAINT fk_prog_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_prog_training FOREIGN KEY (training_id) REFERENCES trainings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 25. quiz_results
CREATE TABLE quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    quiz_id INT NOT NULL,
    score INT NOT NULL,
    correct_count INT NOT NULL,
    total_questions INT NOT NULL,
    passed TINYINT(1) NOT NULL DEFAULT 0,
    answers_json JSON DEFAULT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_result_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_result_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 26. memberships
CREATE TABLE memberships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    plan_name VARCHAR(120) NOT NULL DEFAULT 'KSI-FIT Exclusive Annual Membership',
    annual_price DECIMAL(18,2) NOT NULL DEFAULT 2000000.00,
    status ENUM('Belum Berlangganan', 'Menunggu Pembayaran', 'Aktif', 'Kedaluwarsa', 'Dibatalkan') DEFAULT 'Belum Berlangganan',
    start_date DATE DEFAULT NULL,
    end_date DATE DEFAULT NULL,
    auto_reminder_sent TINYINT(1) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_membership_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 27. membership_transactions
CREATE TABLE membership_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    membership_id INT NOT NULL,
    user_id INT NOT NULL,
    invoice_number VARCHAR(60) NOT NULL UNIQUE,
    amount DECIMAL(18,2) NOT NULL DEFAULT 2000000.00,
    period_years INT NOT NULL DEFAULT 1,
    status ENUM('Menunggu Pembayaran', 'Menunggu Verifikasi Admin', 'Berhasil', 'Ditolak', 'Dibatalkan') DEFAULT 'Menunggu Verifikasi Admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at DATETIME DEFAULT NULL,
    verified_by INT DEFAULT NULL,
    CONSTRAINT fk_mtrans_membership FOREIGN KEY (membership_id) REFERENCES memberships(id) ON DELETE CASCADE,
    CONSTRAINT fk_mtrans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 28. payment_transactions
CREATE TABLE payment_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    membership_transaction_id INT NOT NULL,
    user_id INT NOT NULL,
    payment_method VARCHAR(60) NOT NULL, -- 'Bank Transfer BCA', 'Mandiri VA', 'QRIS', 'Midtrans Gateway'
    sender_account_name VARCHAR(120) NOT NULL,
    reference_number VARCHAR(100) NOT NULL,
    proof_image_url VARCHAR(500) DEFAULT NULL,
    amount_paid DECIMAL(18,2) NOT NULL DEFAULT 2000000.00,
    verification_notes TEXT DEFAULT NULL,
    payment_status ENUM('Pending', 'Verified', 'Rejected') DEFAULT 'Pending',
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_mtrans FOREIGN KEY (membership_transaction_id) REFERENCES membership_transactions(id) ON DELETE CASCADE,
    CONSTRAINT fk_pay_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 29. call_center_messages
CREATE TABLE call_center_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL,
    sender_name VARCHAR(120) NOT NULL,
    sender_email VARCHAR(120) NOT NULL,
    sender_phone VARCHAR(40) NOT NULL,
    category ENUM(
        'Kendala akun',
        'Pertanyaan seputar saham',
        'Kendala pelatihan',
        'Kendala membership',
        'Kendala pembayaran',
        'Kendala website',
        'Pertanyaan lainnya'
    ) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('Pending', 'Diproses', 'Selesai') DEFAULT 'Pending',
    admin_reply TEXT DEFAULT NULL,
    replied_by INT DEFAULT NULL,
    replied_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 30. user_activity_logs (Riwayat Pencarian & Analisis Saham)
CREATE TABLE user_activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    activity_type ENUM('STOCK_SEARCH', 'STOCK_ANALYSIS_VIEW', 'TRAINING_VIEW', 'QUIZ_ATTEMPT', 'PROFILE_UPDATE') NOT NULL,
    reference_code VARCHAR(100) DEFAULT NULL,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed Basic Roles & Levels
INSERT INTO roles (id, role_key, role_name, description) VALUES
(1, 'admin', 'Administrator', 'Hak akses penuh mengelola seluruh konten, pengguna, transaksi, dan konfigurasi KSI-FIT'),
(2, 'user', 'User / Investor', 'Pengguna terdaftar dengan akses sesuai level kemampuan dan status membership');

INSERT INTO experience_levels (id, level_key, level_name, min_score_threshold, description) VALUES
(1, 'Beginner', 'Beginner (Pemula)', 0, 'Untuk pengguna yang baru memulai belajar pasar modal dan dasar investasi saham'),
(2, 'Intermediate', 'Intermediate (Menengah)', 75, 'Untuk pengguna yang telah memahami dasar saham, analisis teknikal, dan fundamental'),
(3, 'Advanced', 'Advanced (Lanjutan/Profesional)', 85, 'Untuk investor berpengalaman dalam strategi trading, manajemen portofolio, dan risiko');
