package com.cmrl.smartcard.domain.otp;

/**
 * Lifecycle states of an OTP record.
 */
public enum OtpStatus {
    /** OTP has been generated but not yet verified. */
    PENDING,
    /** OTP was verified successfully and has been consumed. */
    USED,
    /** OTP was not used before its TTL elapsed. */
    EXPIRED,
    /** Too many failed verification attempts. */
    LOCKED
}
