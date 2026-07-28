package com.cmrl.smartcard.domain.shiftlog;

/**
 * Duty shift types aligned to CMRL station operating hours.
 */
public enum ShiftType {
    /** ~06:00 – 14:00 */
    MORNING,
    /** ~14:00 – 22:00 */
    AFTERNOON,
    /** ~22:00 – 06:00 (for extended operations) */
    NIGHT,
    /** Ad-hoc or split shift. */
    GENERAL
}
