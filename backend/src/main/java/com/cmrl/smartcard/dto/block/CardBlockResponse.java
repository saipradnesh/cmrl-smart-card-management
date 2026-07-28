package com.cmrl.smartcard.dto.block;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a card is successfully blocked.
 */
public record CardBlockResponse(
        // ── Card ──────────────────────────────────────────────────
        UUID         cardId,
        String       cardNumber,
        CardType     cardType,
        CardStatus   cardStatus,
        BigDecimal   balance,
        LocalDate    issueDate,
        LocalDate    expiryDate,

        // ── Customer ──────────────────────────────────────────────
        String       holderName,
        String       mobileNumber,

        // ── Block details ─────────────────────────────────────────
        BlockReason  blockReason,
        String       remarks,

        // ── Transaction ───────────────────────────────────────────
        UUID         transactionId,
        String       referenceNumber,
        LocalDateTime transactionTime,

        // ── Receipt ───────────────────────────────────────────────
        String       receiptNumber,

        // ── Operator / Station ────────────────────────────────────
        String       operatorName,
        String       stationName
) {}
