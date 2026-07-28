-- ============================================================
-- V8 — Add host_balance column to smart_cards
--
-- host_balance: amount recharged via QR/digital modes that has
-- not yet been written to the physical chip. Synchronised during
-- the Balance Sync TOM operation.
-- ============================================================

ALTER TABLE smart_cards
    ADD COLUMN IF NOT EXISTS host_balance NUMERIC(10, 2) NOT NULL DEFAULT 0.00;

ALTER TABLE smart_cards
    ADD CONSTRAINT chk_host_balance_non_negative CHECK (host_balance >= 0);

CREATE INDEX IF NOT EXISTS idx_smart_cards_host_balance
    ON smart_cards (host_balance)
    WHERE host_balance > 0;

COMMENT ON COLUMN smart_cards.host_balance
    IS 'QR/digital balance pending chip write-back via Balance Sync';
