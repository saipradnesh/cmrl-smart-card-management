-- ============================================================
-- V9 — Add End-of-Shift reconciliation columns to shift_logs
-- ============================================================

ALTER TABLE shift_logs
    ADD COLUMN IF NOT EXISTS blocks_done           INTEGER         NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS replacements_done     INTEGER         NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS balance_syncs_done    INTEGER         NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS expected_cash         NUMERIC(12, 2),
    ADD COLUMN IF NOT EXISTS actual_cash           NUMERIC(12, 2),
    ADD COLUMN IF NOT EXISTS cash_difference       NUMERIC(12, 2),
    ADD COLUMN IF NOT EXISTS total_upi_collected   NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS total_card_collected  NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS grand_total_collected NUMERIC(12, 2)  NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS reconciliation_remarks VARCHAR(1000),
    ADD COLUMN IF NOT EXISTS report_generated_at   TIMESTAMP;

COMMENT ON COLUMN shift_logs.expected_cash         IS 'Cash expected based on CASH payments during shift';
COMMENT ON COLUMN shift_logs.actual_cash           IS 'Physical cash counted by operator at EOS';
COMMENT ON COLUMN shift_logs.cash_difference       IS 'actual_cash - expected_cash (positive = surplus)';
COMMENT ON COLUMN shift_logs.grand_total_collected IS 'Total collections = cash + upi + card';
