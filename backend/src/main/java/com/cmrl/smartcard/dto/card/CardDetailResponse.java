package com.cmrl.smartcard.dto.card;

import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.customer.IdType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Detailed card view returned by {@code GET /v1/cards/{cardNumber}}.
 */
public record CardDetailResponse(
        UUID         cardId,
        String       cardNumber,
        CardType     cardType,
        CardStatus   cardStatus,
        BigDecimal   balance,
        LocalDate    issueDate,
        LocalDate    expiryDate,
        Long         tripCount,
        BigDecimal   totalRecharged,

        // ── Customer (null for anonymous cards) ───────────────────
        UUID         customerId,
        String       holderName,
        String       mobileNumber,
        String       email,
        CustomerCategory customerCategory,
        IdType       ovdType,
        String       ovdNumber,

        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
