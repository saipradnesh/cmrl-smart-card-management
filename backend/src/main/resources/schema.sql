-- ============================================================
-- SQLite Schema: CMRL Smart Card Management System (Exact Entity Mapping)
-- ============================================================

-- Stations
CREATE TABLE IF NOT EXISTS stations (
    id TEXT PRIMARY KEY,
    station_code VARCHAR(10) NOT NULL UNIQUE,
    station_name VARCHAR(150) NOT NULL,
    station_name_tamil VARCHAR(150),
    line VARCHAR(20) NOT NULL,
    sequence_number INTEGER NOT NULL,
    is_interchange BOOLEAN NOT NULL DEFAULT 0,
    zone VARCHAR(5),
    platform_count INTEGER,
    has_parking BOOLEAN NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_stations_line ON stations (line);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80),
    date_of_birth DATE,
    gender VARCHAR(20) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(150) UNIQUE,
    address VARCHAR(500),
    pincode VARCHAR(6),
    id_type VARCHAR(20) NOT NULL,
    id_number VARCHAR(50) NOT NULL UNIQUE,
    customer_category VARCHAR(30) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    kyc_verified BOOLEAN NOT NULL DEFAULT 0,
    kyc_verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers (last_name, first_name);

-- Smart Cards
CREATE TABLE IF NOT EXISTS smart_cards (
    id TEXT PRIMARY KEY,
    card_number VARCHAR(20) NOT NULL UNIQUE,
    holder_name VARCHAR(150) NOT NULL,
    balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL,
    card_type VARCHAR(30) NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    mobile_number VARCHAR(15),
    email VARCHAR(150),
    host_balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
    trip_count INTEGER NOT NULL DEFAULT 0,
    total_recharged NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_smart_cards_status ON smart_cards (status);
CREATE INDEX IF NOT EXISTS idx_smart_cards_card_type ON smart_cards (card_type);

-- Operators
CREATE TABLE IF NOT EXISTS operators (
    id TEXT PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(30) NOT NULL,
    assigned_station_id TEXT REFERENCES stations(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    mobile_number VARCHAR(15),
    email VARCHAR(150),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_operators_role ON operators (role);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    smart_card_id TEXT NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    operator_id TEXT REFERENCES operators(id) ON DELETE SET NULL,
    station_id TEXT REFERENCES stations(id) ON DELETE SET NULL,
    transaction_type VARCHAR(30) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    balance_before NUMERIC(10, 2) NOT NULL,
    balance_after NUMERIC(10, 2) NOT NULL,
    reference_number VARCHAR(50) UNIQUE,
    transaction_time TIMESTAMP NOT NULL,
    transaction_status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
    remarks VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_transactions_smart_card_id ON transactions (smart_card_id);
CREATE INDEX IF NOT EXISTS idx_transactions_operator_id ON transactions (operator_id);
CREATE INDEX IF NOT EXISTS idx_transactions_station_id ON transactions (station_id);
CREATE INDEX IF NOT EXISTS idx_transactions_transaction_time ON transactions (transaction_time);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions (transaction_type);

-- Devices
CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,
    device_code VARCHAR(30) NOT NULL UNIQUE,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    device_type VARCHAR(30) NOT NULL,
    station_id TEXT REFERENCES stations(id) ON DELETE RESTRICT,
    device_status VARCHAR(20) NOT NULL,
    manufacturer VARCHAR(100) NOT NULL,
    model_number VARCHAR(50),
    firmware_version VARCHAR(20),
    software_version VARCHAR(20),
    installation_date DATE,
    last_maintenance_date DATE,
    next_maintenance_due DATE,
    last_online_at TIMESTAMP,
    location_description VARCHAR(200),
    ip_address VARCHAR(45),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_devices_station_id ON devices (station_id);
CREATE INDEX IF NOT EXISTS idx_devices_type ON devices (device_type);
CREATE INDEX IF NOT EXISTS idx_devices_status ON devices (device_status);

-- Shift Logs
CREATE TABLE IF NOT EXISTS shift_logs (
    id TEXT PRIMARY KEY,
    operator_id TEXT NOT NULL REFERENCES operators(id) ON DELETE RESTRICT,
    station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    device_id TEXT REFERENCES devices(id) ON DELETE SET NULL,
    shift_start TIMESTAMP NOT NULL,
    shift_end TIMESTAMP,
    shift_status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    shift_type VARCHAR(20) NOT NULL,
    opening_cash NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    closing_cash NUMERIC(12, 2),
    total_cash_collected NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_digital_collected NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_transactions INTEGER NOT NULL DEFAULT 0,
    cards_issued INTEGER NOT NULL DEFAULT 0,
    recharges_done INTEGER NOT NULL DEFAULT 0,
    supervisor_remarks VARCHAR(1000),
    closed_by_id TEXT REFERENCES operators(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    total_recharge_count INTEGER DEFAULT 0,
    total_recharge_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_refund_count INTEGER DEFAULT 0,
    total_refund_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_replacement_count INTEGER DEFAULT 0,
    total_replacement_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_issuance_count INTEGER DEFAULT 0,
    total_issuance_amount NUMERIC(10, 2) DEFAULT 0.00,
    cash_collected NUMERIC(10, 2) DEFAULT 0.00,
    card_collected NUMERIC(10, 2) DEFAULT 0.00,
    upi_collected NUMERIC(10, 2) DEFAULT 0.00,
    net_collected NUMERIC(10, 2) DEFAULT 0.00,
    opening_balance NUMERIC(10, 2) DEFAULT 0.00,
    closing_balance NUMERIC(10, 2) DEFAULT 0.00,
    declared_cash NUMERIC(10, 2) DEFAULT 0.00,
    declared_card NUMERIC(10, 2) DEFAULT 0.00,
    declared_upi NUMERIC(10, 2) DEFAULT 0.00
);
CREATE INDEX IF NOT EXISTS idx_shift_logs_operator_id ON shift_logs (operator_id);
CREATE INDEX IF NOT EXISTS idx_shift_logs_station_id ON shift_logs (station_id);
CREATE INDEX IF NOT EXISTS idx_shift_logs_device_id ON shift_logs (device_id);
CREATE INDEX IF NOT EXISTS idx_shift_logs_shift_start ON shift_logs (shift_start);
CREATE INDEX IF NOT EXISTS idx_shift_logs_status ON shift_logs (shift_status);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    smart_card_id TEXT NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    operator_id TEXT NOT NULL REFERENCES operators(id) ON DELETE RESTRICT,
    station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    amount NUMERIC(10, 2) NOT NULL,
    payment_mode VARCHAR(20) NOT NULL,
    payment_status VARCHAR(20) NOT NULL,
    payment_time TIMESTAMP NOT NULL,
    payment_reference VARCHAR(100) UNIQUE,
    gateway_transaction_id VARCHAR(100),
    tendered_amount NUMERIC(10, 2),
    change_amount NUMERIC(10, 2),
    remarks VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_payments_smart_card_id ON payments (smart_card_id);
CREATE INDEX IF NOT EXISTS idx_payments_operator_id ON payments (operator_id);
CREATE INDEX IF NOT EXISTS idx_payments_station_id ON payments (station_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_time ON payments (payment_time);
CREATE INDEX IF NOT EXISTS idx_payments_mode ON payments (payment_mode);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments (payment_status);

-- Adjustments
CREATE TABLE IF NOT EXISTS adjustments (
    id TEXT PRIMARY KEY,
    smart_card_id TEXT NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    operator_id TEXT NOT NULL REFERENCES operators(id) ON DELETE RESTRICT,
    authorised_by_id TEXT REFERENCES operators(id) ON DELETE SET NULL,
    adjustment_type VARCHAR(30) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    balance_before NUMERIC(10, 2) NOT NULL,
    balance_after NUMERIC(10, 2) NOT NULL,
    adjustment_time TIMESTAMP NOT NULL,
    reason VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'APPROVED',
    reference_ticket VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_adjustments_smart_card_id ON adjustments (smart_card_id);
CREATE INDEX IF NOT EXISTS idx_adjustments_operator_id ON adjustments (operator_id);
CREATE INDEX IF NOT EXISTS idx_adjustments_type ON adjustments (adjustment_type);
CREATE INDEX IF NOT EXISTS idx_adjustments_time ON adjustments (adjustment_time);
CREATE INDEX IF NOT EXISTS idx_adjustments_status ON adjustments (status);

-- Receipts
CREATE TABLE IF NOT EXISTS receipts (
    id TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE RESTRICT,
    operator_id TEXT NOT NULL REFERENCES operators(id) ON DELETE RESTRICT,
    station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    receipt_number VARCHAR(30) NOT NULL UNIQUE,
    receipt_type VARCHAR(30) NOT NULL,
    issued_at TIMESTAMP NOT NULL,
    card_number VARCHAR(20) NOT NULL,
    holder_name VARCHAR(150) NOT NULL,
    transaction_amount NUMERIC(10, 2) NOT NULL,
    balance_before NUMERIC(10, 2) NOT NULL,
    balance_after NUMERIC(10, 2) NOT NULL,
    station_name VARCHAR(150) NOT NULL,
    operator_name VARCHAR(150) NOT NULL,
    print_status VARCHAR(20) NOT NULL DEFAULT 'NOT_PRINTED',
    printed_at TIMESTAMP,
    reprint_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_receipts_station_id ON receipts (station_id);
CREATE INDEX IF NOT EXISTS idx_receipts_operator_id ON receipts (operator_id);
CREATE INDEX IF NOT EXISTS idx_receipts_issued_at ON receipts (issued_at);
CREATE INDEX IF NOT EXISTS idx_receipts_receipt_type ON receipts (receipt_type);
CREATE INDEX IF NOT EXISTS idx_receipts_card_number ON receipts (card_number);

-- Otp Records
CREATE TABLE IF NOT EXISTS otp_records (
    id TEXT PRIMARY KEY,
    mobile_number VARCHAR(15) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    expiry_time TIMESTAMP NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);
