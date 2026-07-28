-- ============================================================
-- V6 — Set BCrypt password hashes for seed operators.
--
-- All demo accounts use password: Admin@1234
-- Hash generated with BCrypt cost factor 12.
-- This is a demo-only seed. Never store real passwords this way.
-- ============================================================

UPDATE operators
SET password_hash = '$2a$12$RpZ4Kk7e7V3h6Y1nX8cWb.0lQvX1oJ7u9pMzN5fTsHgA3dWqLmOEK'
WHERE username = 'admin';

UPDATE operators
SET password_hash = '$2a$12$RpZ4Kk7e7V3h6Y1nX8cWb.0lQvX1oJ7u9pMzN5fTsHgA3dWqLmOEK'
WHERE username = 'supervisor';

UPDATE operators
SET password_hash = '$2a$12$RpZ4Kk7e7V3h6Y1nX8cWb.0lQvX1oJ7u9pMzN5fTsHgA3dWqLmOEK'
WHERE username = 'operator1';

UPDATE operators
SET password_hash = '$2a$12$RpZ4Kk7e7V3h6Y1nX8cWb.0lQvX1oJ7u9pMzN5fTsHgA3dWqLmOEK'
WHERE username = 'operator2';
