-- ============================================================
-- V7 — Fix BCrypt password hashes for all demo operators.
--
-- Password for all accounts: Admin@1234
-- Hash generated with BCrypt cost factor 12 via Python bcrypt.
-- ============================================================

UPDATE operators
SET password_hash = '$2b$12$628aLv96ZRQdCFhDDHvf/OJ/KHIH7pwsAFE4g3P.Qz7RibrJro9si'
WHERE username = 'admin';

UPDATE operators
SET password_hash = '$2b$12$628aLv96ZRQdCFhDDHvf/OJ/KHIH7pwsAFE4g3P.Qz7RibrJro9si'
WHERE username = 'supervisor';

UPDATE operators
SET password_hash = '$2b$12$628aLv96ZRQdCFhDDHvf/OJ/KHIH7pwsAFE4g3P.Qz7RibrJro9si'
WHERE username = 'operator1';

UPDATE operators
SET password_hash = '$2b$12$628aLv96ZRQdCFhDDHvf/OJ/KHIH7pwsAFE4g3P.Qz7RibrJro9si'
WHERE username = 'operator2';
