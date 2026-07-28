package com.cmrl.smartcard.dto.replacement;

import com.cmrl.smartcard.domain.transaction.TransactionStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Single entry in the replacement history for a card.
 * Returned by {@code GET /v1/cards/{cardNumber}/replacement-history}.
 */
public record ReplacementHistoryItem(
        UUID              transactionId,
        String            referenceNumber,
        /** Old card number that was replaced. */
        String            oldCardNumber,
        /** New card number that was issued. */
        String            newCardNumber,
        /** Fixed replacement fee charged — ₹100. */
        BigDecimal        replacementFee,
        /** Balance that was on the old blocked card and was forfeited. */
        BigDecimal        forfeitedBalance,
        ReplacementReason reason,
        String            remarks,
        TransactionStatus status,
        LocalDateTime     replacementTime,
        String            operatorName,
        String            stationName,
        String            receiptNumber
) {}
