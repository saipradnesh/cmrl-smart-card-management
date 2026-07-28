package com.cmrl.smartcard.dto.card;

import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a successful card issuance.
 * Contains a snapshot of the new card and its linked customer.
 */
public record IssueCardResponse(
        // ── Card details ──────────────────────────────────────────
        UUID         cardId,
        String       cardNumber,
        CardType     cardType,
        CardStatus   cardStatus,
        BigDecimal   balance,
        LocalDate    issueDate,
        LocalDate    expiryDate,

        // ── Customer snapshot ─────────────────────────────────────
        UUID         customerId,
        String       holderName,
        String       mobileNumber,
        CustomerCategory customerCategory,

        // ── Transaction reference ─────────────────────────────────
        UUID         transactionId,
        String       referenceNumber,
        LocalDateTime transactionTime,

        // ── Receipt ───────────────────────────────────────────────
        String       receiptNumber
) {}
