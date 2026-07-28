package com.cmrl.smartcard.domain.adjustment;

/**
 * Categories of manual balance adjustments on a Smart Card.
 */
public enum AdjustmentType {
    /** Correct an overcharge from a previous trip. */
    OVERCHARGE_CORRECTION,
    /** Refund for a failed transaction that debited the card. */
    FAILED_TRANSACTION_REFUND,
    /** Balance transfer from an old card to a replacement card. */
    CARD_REPLACEMENT_TRANSFER,
    /** Apply a concession credit (e.g. student, senior citizen). */
    CONCESSION_CREDIT,
    /** Write-off a negative balance (should not occur but handled defensively). */
    BALANCE_WRITE_OFF,
    /** Goodwill credit approved by management. */
    GOODWILL_CREDIT,
    /** Miscellaneous operational debit. */
    OPERATIONAL_DEBIT,
    /** Other — reason must be specified. */
    OTHER
}
