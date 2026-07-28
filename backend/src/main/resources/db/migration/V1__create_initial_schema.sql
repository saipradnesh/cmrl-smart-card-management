-- ============================================================
-- V1 — Initial Schema: CMRL Smart Card Management System
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- Stations
-- ============================================================
CREATE TABLE stations (
    id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    station_code    VARCHAR(10) NOT NULL UNIQUE,
    station_name    VARCHAR(150) NOT NULL,
    station_name_tamil VARCHAR(150),
    line            VARCHAR(20) NOT NULL,
    sequence_number INTEGER     NOT NULL,
    is_interchange  BOOLEAN     NOT NULL DEFAULT FALSE,
    zone            VARCHAR(5),
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100),
    updated_by      VARCHAR(100)
);

CREATE INDEX idx_stations_line ON stations (line);

-- ============================================================
-- Smart Cards
-- ============================================================
CREATE TABLE smart_cards (
    id              UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    card_number     VARCHAR(20)     NOT NULL UNIQUE,
    holder_name     VARCHAR(150)    NOT NULL,
    balance         NUMERIC(10, 2)  NOT NULL DEFAULT 0.00,
    status          VARCHAR(20)     NOT NULL,
    card_type       VARCHAR(30)     NOT NULL,
    issue_date      DATE            NOT NULL,
    expiry_date     DATE            NOT NULL,
    mobile_number   VARCHAR(15),
    email           VARCHAR(150),
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100),
    updated_by      VARCHAR(100),
    CONSTRAINT chk_balance_non_negative CHECK (balance >= 0)
);

CREATE INDEX idx_smart_cards_status   ON smart_cards (status);
CREATE INDEX idx_smart_cards_card_type ON smart_cards (card_type);

-- ============================================================
-- Operators
-- ============================================================
CREATE TABLE operators (
    id                  UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_id         VARCHAR(20) NOT NULL UNIQUE,
    username            VARCHAR(50) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(150) NOT NULL,
    role                VARCHAR(30) NOT NULL,
    assigned_station_id UUID        REFERENCES stations(id) ON DELETE SET NULL,
    is_active           BOOLEAN     NOT NULL DEFAULT TRUE,
    mobile_number       VARCHAR(15),
    created_at          TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          VARCHAR(100),
    updated_by          VARCHAR(100)
);

CREATE INDEX idx_operators_role ON operators (role);

-- ============================================================
-- Transactions
-- ============================================================
CREATE TABLE transactions (
    id                  UUID            NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    smart_card_id       UUID            NOT NULL REFERENCES smart_cards(id) ON DELETE RESTRICT,
    transaction_type    VARCHAR(30)     NOT NULL,
    amount              NUMERIC(10, 2)  NOT NULL,
    balance_before      NUMERIC(10, 2)  NOT NULL,
    balance_after       NUMERIC(10, 2)  NOT NULL,
    station_code        VARCHAR(10),
    operator_id         VARCHAR(50),
    reference_number    VARCHAR(50)     UNIQUE,
    transaction_time    TIMESTAMP       NOT NULL,
    remarks             VARCHAR(500),
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          VARCHAR(100),
    updated_by          VARCHAR(100)
);

CREATE INDEX idx_transactions_smart_card_id   ON transactions (smart_card_id);
CREATE INDEX idx_transactions_transaction_time ON transactions (transaction_time DESC);
CREATE INDEX idx_transactions_type            ON transactions (transaction_type);
