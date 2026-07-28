package com.cmrl.smartcard.domain.payment;

/**
 * Lifecycle status of a payment record.
 */
public enum PaymentStatus {
    PENDING,
    SUCCESS,
    FAILED,
    REFUNDED,
    PARTIALLY_REFUNDED
}
