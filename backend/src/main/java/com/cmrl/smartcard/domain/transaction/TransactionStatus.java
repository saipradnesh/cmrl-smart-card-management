package com.cmrl.smartcard.domain.transaction;

/**
 * Outcome status of a transaction attempt.
 */
public enum TransactionStatus {
    SUCCESS,
    FAILED,
    REVERSED,
    PENDING
}
