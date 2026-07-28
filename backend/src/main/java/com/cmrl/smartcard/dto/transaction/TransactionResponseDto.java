package com.cmrl.smartcard.dto.transaction;

import com.cmrl.smartcard.domain.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO returned by Transaction read operations.
 */
public record TransactionResponseDto(
        UUID id,
        UUID smartCardId,
        String cardNumber,
        TransactionType transactionType,
        BigDecimal amount,
        BigDecimal balanceBefore,
        BigDecimal balanceAfter,
        String stationCode,
        String operatorId,
        String referenceNumber,
        LocalDateTime transactionTime,
        String remarks
) {}
