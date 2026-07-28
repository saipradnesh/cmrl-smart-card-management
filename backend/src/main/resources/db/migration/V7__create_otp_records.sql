-- ============================================================
-- V7 — Create OTP Records table for card-block OTP workflow
-- ============================================================

CREATE TABLE otp_records (
    id              UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id     UUID        NOT NULL REFERENCES customers(id)    ON DELETE CASCADE,
    smart_card_id   UUID        NOT NULL REFERENCES smart_cards(id)  ON DELETE CASCADE,
    otp_code        VARCHAR(6)  NOT NULL,
    expires_at      TIMESTAMP   NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    sent_to_mobile  VARCHAR(15),
    attempt_count   INTEGER     NOT NULL DEFAULT 0,
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100),
    updated_by      VARCHAR(100),
    CONSTRAINT chk_otp_attempt_count CHECK (attempt_count >= 0)
);

CREATE INDEX idx_otp_customer_id ON otp_records (customer_id);
CREATE INDEX idx_otp_card_id     ON otp_records (smart_card_id);
CREATE INDEX idx_otp_expires_at  ON otp_records (expires_at);
CREATE INDEX idx_otp_status      ON otp_records (status);
