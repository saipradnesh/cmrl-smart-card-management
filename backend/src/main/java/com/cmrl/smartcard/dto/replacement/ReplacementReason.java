package com.cmrl.smartcard.dto.replacement;

/**
 * Allowed reasons for replacing a CMRL Smart Card.
 */
public enum ReplacementReason {
    DAMAGED,
    LOST,
    STOLEN,
    CHIP_MALFUNCTION,
    MAGNETIC_STRIPE_FAILURE,
    CARD_EXPIRED,
    OTHER
}
