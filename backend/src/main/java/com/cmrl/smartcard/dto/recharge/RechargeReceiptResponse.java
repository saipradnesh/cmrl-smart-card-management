package com.cmrl.smartcard.dto.recharge;

import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.receipt.PrintStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Full receipt detail returned by {@code GET /v1/recharge/receipt/{receiptNumber}}.
 */
public record RechargeReceiptResponse(
        UUID        receiptId,
        String      receiptNumber,
        PrintStatus printStatus,
        Integer     reprintCount,
        LocalDateTime issuedAt,

        String      cardNumber,
        String      holderName,
        BigDecimal  rechargeAmount,
        BigDecimal  balanceBefore,
        BigDecimal  balanceAfter,
        PaymentMode paymentMode,

        String      transactionReference,
        String      stationName,
        String      operatorName
) {}
