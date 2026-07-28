-- ============================================================
-- Seed: Sample Operators (DEV / DEMO only)
-- ============================================================
-- Passwords are bcrypt-hashed. Plaintext = 'Admin@1234'
-- DO NOT use in production.

INSERT INTO operators (employee_id, username, password_hash, full_name, role, is_active)
VALUES
    ('EMP001', 'admin',      '$2a$12$placeholder_bcrypt_hash_here_admin',    'System Administrator',  'ADMIN',              TRUE),
    ('EMP002', 'supervisor', '$2a$12$placeholder_bcrypt_hash_here_super',    'Station Supervisor',    'STATION_SUPERVISOR', TRUE),
    ('EMP003', 'operator1',  '$2a$12$placeholder_bcrypt_hash_here_op1',      'Priya Rajan',           'STATION_OPERATOR',   TRUE),
    ('EMP004', 'operator2',  '$2a$12$placeholder_bcrypt_hash_here_op2',      'Karthik Selvam',        'STATION_OPERATOR',   TRUE)
ON CONFLICT (username) DO NOTHING;
