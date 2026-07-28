-- ============================================================
-- V3 — Extend Schema: Full Domain Model
-- Adds: customers, payments, adjustments, devices, shift_logs,
--       receipts tables.
-- Alters: smart_cards (customer FK, trip_count, total_recharged),
--         operators   (email column),
--         transactions (operator FK, station FK as UUID,
--                       transaction_status column),
--         stations    (platform_count, has_parking, is_active).
-- ============================================================

-- ============================================================
-- ALTER: stations — add operational columns
-- ============================================================
ALTER TABLE stations
    ADD COLUMN IF NOT EXISTS platform_count  INTEGER,
    ADD COLUMN IF NOT EXISTS has_parking     BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS is_active       BOOLEAN NOT NULL DEFAULT TRUE;

-- ============================================================
-- ALTER: operators — add email column
-- ============================================================
ALTER TABLE operators
    ADD COLUMN IF NOT EXISTS email VARCHAR(150);

-- ============================================================
-- Customers
-- ============================================================
CREATE TABLE customers (
    id                  UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name          VARCHAR(80)     NOT NULL,
    last_name           VARCHAR(80),
    date_of_birth       DATE,
    gender              VARCHAR(20)     NOT NULL,
    mobile_number       VARCHAR(15)     NOT NULL UNIQUE,
    email               VARCHAR(150)    UNIQUE,
    address             VARCHAR(500),
    pincode             VARCHAR(6),
    id_type             VARCHAR(20)     NOT NULL,
    id_number           VARCHAR(50)     NOT NULL UNIQUE,
    customer_category   VARCHAR(30)     NOT NULL,
    is_active           BOOLEAN         NOT NULL DEFAULT TRUE,
    kyc_verified        BOOLEAN         NOT NULL DEFAULT FALSE,
    kyc_verified_at     TIMESTAMP,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          VARCHAR(100),
    updated_by          VARCHAR(100),
    CONSTRAINT uq_customers_mobile    UNIQUE (mobile_number),
    CONSTRAINT uq_customers_email     UNIQUE (email),
    CONSTRAINT uq_customers_id_number UNIQUE (id_number)
);

CREATE INDEX idx_customers_name    ON customers (last_name, first_name);
CREATE INDEX idx_customers_id_type ON customers (id_type);
CREATE INDEX idx_customers_active  ON customers (is_active) WHERE is_active = TRUE;

-- ============================================================
-- ALTER: smart_cards — add customer FK + counters
-- ============================================================
ALTER TABLE smart_cards
    ADD COLUMN IF NOT EXISTS customer_id     UUID REFERENCES customers(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS trip_count      BIGINT          NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS total_recharged NUMERIC(12, 2)  NOT NULL DEFAULT 0.00;

CREATE INDEX IF NOT EXISTS idx_smart_cards_customer ON smart_cards (customer_id);

-- ============================================================
-- ALTER: transactions — promote operator_id and station to FK
--         Add transaction_status, rename station_code → station_id
-- ============================================================
-- Add new FK columns alongside existing string columns
ALTER TABLE transactions
    ADD COLUMN IF NOT EXISTS operator_fk_id     UUID REFERENCES operators(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS station_fk_id      UUID REFERENCES stations(id)  ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS transaction_status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS';

CREATE INDEX IF NOT EXISTS idx_transactions_operator_id ON transactions (operator_fk_id);
CREATE INDEX IF NOT EXISTS idx_transactions_station_id  ON transactions (station_fk_id);

-- ============================================================
-- Devices
-- ============================================================
CREATE TABLE devices (
    id                      UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    device_code             VARCHAR(30) NOT NULL UNIQUE,
    serial_number           VARCHAR(100) NOT NULL UNIQUE,
    device_type             VARCHAR(30) NOT NULL,
    station_id              UUID        NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    device_status           VARCHAR(20) NOT NULL,
    manufacturer            VARCHAR(100) NOT NULL,
    model_number            VARCHAR(50),
    firmware_version        VARCHAR(20),
    software_version        VARCHAR(20),
    installation_date       DATE,
    last_maintenance_date   DATE,
    next_maintenance_due    DATE,
    last_online_at          TIMESTAMP,
    location_description    VARCHAR(200),
    ip_address              VARCHAR(45),
    created_at              TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by              VARCHAR(100),
    updated_by              VARCHAR(100),
    CONSTRAINT uq_devices_serial_number UNIQUE (serial_number),
    CONSTRAINT uq_devices_device_code   UNIQUE (device_code)
);

CREATE INDEX idx_devices_station_id ON devices (station_id);
CREATE INDEX idx_devices_type       ON devices (device_type);
CREATE INDEX idx_devices_status     ON devices (device_status);

-- ============================================================
-- Shift Logs
-- ============================================================
CREATE TABLE shift_logs (
    id                      UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    operator_id             UUID            NOT NULL REFERENCES operators(id) ON DELETE RESTRICT,
    station_id              UUID            NOT NULL REFERENCES stations(id)  ON DELETE RESTRICT,
    device_id               UUID            REFERENCES devices(id)  ON DELETE SET NULL,
    shift_start             TIMESTAMP       NOT NULL,
    shift_end               TIMESTAMP,
    shift_status            VARCHAR(20)     NOT NULL DEFAULT 'OPEN',
    shift_type              VARCHAR(20)     NOT NULL,
    opening_cash            NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    closing_cash            NUMERIC(12, 2),
    total_cash_collected    NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    total_digital_collected NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    total_transactions      INTEGER         NOT NULL DEFAULT 0,
    cards_issued            INTEGER         NOT NULL DEFAULT 0,
    recharges_done          INTEGER         NOT NULL DEFAULT 0,
    supervisor_remarks      VARCHAR(1000),
    closed_by_id            UUID            REFERENCES operators(id) ON DELETE SET NULL,
    created_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by              VARCHAR(100),
    updated_by              VARCHAR(100),
    CONSTRAINT chk_shift_logs_cash_non_negative     CHECK (opening_cash >= 0),
    CONSTRAINT chk_shift_logs_totals_non_negative   CHECK (total_transactions >= 0),
    CONSTRAINT chk_shift_end_after_start            CHECK (shift_end IS NULL OR shift_end > shift_start)
);

CREATE INDEX idx_shift_logs_operator_id ON shift_logs (operator_id);
CREATE INDEX idx_shift_logs_station_id  ON shift_logs (station_id);
CREATE INDEX idx_shift_logs_device_id   ON shift_logs (device_id);
CREATE INDEX idx_shift_logs_shift_start ON shift_logs (shift_start DESC);
CREATE INDEX idx_shift_logs_status      ON shift_logs (shift_status);

-- ============================================================
-- Payments
-- ============================================================
CREATE TABLE payments (
    id                      UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    smart_card_id           UUID            NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    operator_id             UUID            NOT NULL REFERENCES operators(id)   ON DELETE RESTRICT,
    station_id              UUID            NOT NULL REFERENCES stations(id)    ON DELETE RESTRICT,
    amount                  NUMERIC(10, 2)  NOT NULL,
    payment_mode            VARCHAR(20)     NOT NULL,
    payment_status          VARCHAR(20)     NOT NULL,
    payment_time            TIMESTAMP       NOT NULL,
    payment_reference       VARCHAR(100)    UNIQUE,
    gateway_transaction_id  VARCHAR(100),
    tendered_amount         NUMERIC(10, 2),
    change_amount           NUMERIC(10, 2),
    remarks                 VARCHAR(500),
    created_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by              VARCHAR(100),
    updated_by              VARCHAR(100),
    CONSTRAINT uq_payments_reference    UNIQUE (payment_reference),
    CONSTRAINT chk_payments_amount_pos  CHECK (amount > 0),
    CONSTRAINT chk_payments_tendered    CHECK (tendered_amount IS NULL OR tendered_amount >= amount)
);

CREATE INDEX idx_payments_smart_card_id ON payments (smart_card_id);
CREATE INDEX idx_payments_operator_id   ON payments (operator_id);
CREATE INDEX idx_payments_station_id    ON payments (station_id);
CREATE INDEX idx_payments_payment_time  ON payments (payment_time DESC);
CREATE INDEX idx_payments_mode          ON payments (payment_mode);
CREATE INDEX idx_payments_status        ON payments (payment_status);

-- ============================================================
-- Adjustments
-- ============================================================
CREATE TABLE adjustments (
    id                  UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    smart_card_id       UUID            NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    operator_id         UUID            NOT NULL REFERENCES operators(id)   ON DELETE RESTRICT,
    authorised_by_id    UUID            REFERENCES operators(id) ON DELETE SET NULL,
    adjustment_type     VARCHAR(30)     NOT NULL,
    amount              NUMERIC(10, 2)  NOT NULL,
    balance_before      NUMERIC(10, 2)  NOT NULL,
    balance_after       NUMERIC(10, 2)  NOT NULL,
    adjustment_time     TIMESTAMP       NOT NULL,
    reason              VARCHAR(1000)   NOT NULL,
    status              VARCHAR(20)     NOT NULL DEFAULT 'APPROVED',
    reference_ticket    VARCHAR(50),
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          VARCHAR(100),
    updated_by          VARCHAR(100),
    CONSTRAINT chk_adjustments_reason_not_empty CHECK (LENGTH(TRIM(reason)) > 0)
);

CREATE INDEX idx_adjustments_smart_card_id ON adjustments (smart_card_id);
CREATE INDEX idx_adjustments_operator_id   ON adjustments (operator_id);
CREATE INDEX idx_adjustments_type          ON adjustments (adjustment_type);
CREATE INDEX idx_adjustments_time          ON adjustments (adjustment_time DESC);
CREATE INDEX idx_adjustments_status        ON adjustments (status);

-- ============================================================
-- Receipts
-- ============================================================
CREATE TABLE receipts (
    id                  UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    transaction_id      UUID            NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE RESTRICT,
    operator_id         UUID            NOT NULL REFERENCES operators(id)   ON DELETE RESTRICT,
    station_id          UUID            NOT NULL REFERENCES stations(id)    ON DELETE RESTRICT,
    receipt_number      VARCHAR(30)     NOT NULL UNIQUE,
    receipt_type        VARCHAR(30)     NOT NULL,
    issued_at           TIMESTAMP       NOT NULL,
    card_number         VARCHAR(20)     NOT NULL,
    holder_name         VARCHAR(150)    NOT NULL,
    transaction_amount  NUMERIC(10, 2)  NOT NULL,
    balance_before      NUMERIC(10, 2)  NOT NULL,
    balance_after       NUMERIC(10, 2)  NOT NULL,
    station_name        VARCHAR(150)    NOT NULL,
    operator_name       VARCHAR(150)    NOT NULL,
    print_status        VARCHAR(20)     NOT NULL DEFAULT 'NOT_PRINTED',
    printed_at          TIMESTAMP,
    reprint_count       INTEGER         NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          VARCHAR(100),
    updated_by          VARCHAR(100),
    CONSTRAINT uq_receipts_receipt_number UNIQUE (receipt_number),
    CONSTRAINT uq_receipts_transaction_id UNIQUE (transaction_id),
    CONSTRAINT chk_receipts_reprint_count CHECK (reprint_count >= 0)
);

CREATE INDEX idx_receipts_station_id   ON receipts (station_id);
CREATE INDEX idx_receipts_operator_id  ON receipts (operator_id);
CREATE INDEX idx_receipts_issued_at    ON receipts (issued_at DESC);
CREATE INDEX idx_receipts_receipt_type ON receipts (receipt_type);
CREATE INDEX idx_receipts_card_number  ON receipts (card_number);
