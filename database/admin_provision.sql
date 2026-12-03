-- ============================================================================
-- MEKANISME KHUSUS PEMBUATAN AKUN ADMINISTRATOR KSI-FIT DI DATABASE
-- ============================================================================
USE ksi_fit_db;

INSERT INTO users (role_id, level_id, full_name, username, email, password_hash, phone, is_active)
VALUES (
  1, -- role_id 1 = admin
  3, -- level_id 3 = Advanced
  'Dr. Hendra Kusuma, S.E., M.M.',
  'admin',
  'admin@ksifit.id',
  '$2b$12$KSIFITAdminBcryptHashPlaceholder2026',
  '+62 856-4033-1830',
  1
);
