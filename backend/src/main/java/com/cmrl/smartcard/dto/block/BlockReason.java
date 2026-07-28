package com.cmrl.smartcard.dto.block;

/**
 * Reasons a customer can request their CMRL Smart Card to be blocked.
 */
public enum BlockReason {
    LOST,
    STOLEN,
    SUSPECTED_FRAUD,
    DAMAGED_CHIP,
    PERSONAL_REQUEST,
    OTHER
}
