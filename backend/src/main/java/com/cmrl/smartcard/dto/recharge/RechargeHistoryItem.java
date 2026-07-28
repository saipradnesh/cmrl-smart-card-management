package com.cmrl.smartcard.dto.recharge;

import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Single item in the recharge history list for a card.
 */
public record RechargeHistoryItem(
        UUID            transactionId,
        String          referenceNumber,
        BigDecimal      amount,
        BigDecimal      balanceBefore,
        BigDecimal      balanceAfter,
        PaymentMode     paymentMode,
        TransactionStatus status,
        LocalDateTime   transactionTime,
        String          stationName,
        String          operatorName,
        String          receiptNumber
) {}
