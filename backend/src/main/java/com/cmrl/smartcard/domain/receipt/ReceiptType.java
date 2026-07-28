package com.cmrl.smartcard.domain.receipt;

/**
 * Type of transaction a receipt was issued for.
 */
public enum ReceiptType {
    CARD_ISSUANCE,
    RECHARGE,
    REFUND,
    CARD_BLOCK,
    CARD_UNBLOCK,
    CARD_REPLACEMENT,
    ADJUSTMENT,
    BALANCE_INQUIRY
}
