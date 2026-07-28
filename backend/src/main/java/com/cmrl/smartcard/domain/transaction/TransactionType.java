package com.cmrl.smartcard.domain.transaction;

/**
 * Types of transactions that can be performed on a Smart Card.
 */
public enum TransactionType {
    RECHARGE,
    TRIP_DEBIT,
    REFUND,
    CARD_ISSUANCE,
    CARD_BLOCK,
    CARD_UNBLOCK,
    BALANCE_INQUIRY,
    CARD_REPLACEMENT,
    CONCESSION_RECHARGE,
    BALANCE_SYNC
}
