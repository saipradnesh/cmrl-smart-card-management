package com.cmrl.smartcard.domain.shiftlog;

/**
 * Lifecycle status of an operator shift.
 */
public enum ShiftStatus {
    /** Shift is currently active — operator is logged in. */
    OPEN,
    /** Shift has been closed by the operator or supervisor. */
    CLOSED,
    /** Shift was closed without proper sign-off (e.g. system crash, no-show). */
    FORCE_CLOSED,
    /** Shift is under audit review. */
    UNDER_REVIEW
}
