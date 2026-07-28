package com.cmrl.smartcard.dto.sync;

import com.cmrl.smartcard.domain.transaction.TransactionStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Single entry in the balance sync history for a card.
 */
public record SyncHistoryItem(
        UUID              transactionId,
        String            referenceNumber,
        BigDecimal        transferredAmount,
        BigDecimal        chipBalanceBefore,
        BigDecimal        chipBalanceAfter,
        BigDecimal        hostBalanceBefore,
        BigDecimal        hostBalanceAfter,
        TransactionStatus status,
        LocalDateTime     syncTime,
        String            operatorName,
        String            stationName,
        String            receiptNumber
) {}
