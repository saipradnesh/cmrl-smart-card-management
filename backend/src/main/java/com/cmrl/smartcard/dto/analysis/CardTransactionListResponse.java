package com.cmrl.smartcard.dto.analysis;

import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Single transaction row returned by
 * {@code GET /v1/cards/{cardNumber}/transactions}.
 */
public record CardTransactionListResponse(
        UUID              id,
        String            referenceNumber,
        TransactionType   transactionType,
        BigDecimal        amount,
        BigDecimal        balanceBefore,
        BigDecimal        balanceAfter,
        String            stationName,
        String            stationCode,
        String            operatorName,
        LocalDateTime     transactionTime,
        TransactionStatus status,
        String            remarks
) {}
