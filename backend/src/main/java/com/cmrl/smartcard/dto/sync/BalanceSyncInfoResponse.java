package com.cmrl.smartcard.dto.sync;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Returned by {@code GET /v1/sync/card-info?cardNumber=}.
 * Displays current chip balance, host balance, and computed sync preview.
 */
public record BalanceSyncInfoResponse(

        // ── Card ────────────────────────────────────────────────
        UUID        cardId,
        String      cardNumber,
        CardType    cardType,
        CardStatus  cardStatus,
        String      holderName,
        String      mobileNumber,
        LocalDate   issueDate,
        LocalDate   expiryDate,

        // ── Balance detail ───────────────────────────────────────
        /** Current chip (physical card) balance. */
        BigDecimal  chipBalance,

        /** Host (server-side QR) balance pending sync. */
        BigDecimal  hostBalance,

        /** Maximum allowed chip balance — ₹2000. */
        BigDecimal  maxChipBalance,

        /** Available capacity on the chip = maxChipBalance - chipBalance. */
        BigDecimal  availableChipCapacity,

        /**
         * Amount that WILL be transferred during sync =
         * min(hostBalance, availableChipCapacity).
         */
        BigDecimal  pendingSyncAmount,

        // ── Status messages ──────────────────────────────────────
        boolean     canSync,
        String      syncStatusMessage
) {}
