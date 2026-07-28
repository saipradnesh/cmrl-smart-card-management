package com.cmrl.smartcard.dto.smartcard;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO returned by Smart Card read operations.
 */
public record SmartCardResponseDto(
        UUID id,
        String cardNumber,
        String holderName,
        BigDecimal balance,
        CardStatus status,
        CardType cardType,
        LocalDate issueDate,
        LocalDate expiryDate,
        String mobileNumber,
        String email,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
