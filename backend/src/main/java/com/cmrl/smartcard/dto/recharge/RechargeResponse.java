package com.cmrl.smartcard.dto.recharge;

import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a successful recharge.
 * Used by the frontend to render the Success / Receipt screen.
 */
public record RechargeResponse(

        // ── Card snapshot ─────────────────────────────────────────
        UUID        cardId,
        String      cardNumber,
        CardType    cardType,
        String      holderName,
        String      mobileNumber,

        // ── Balance ───────────────────────────────────────────────
        BigDecimal  rechargeAmount,
        BigDecimal  balanceBefore,
        BigDecimal  balanceAfter,

        // ── Payment ───────────────────────────────────────────────
        PaymentMode paymentMode,
        BigDecimal  tenderedAmount,
        BigDecimal  changeAmount,

        // ── Transaction ───────────────────────────────────────────
        UUID        transactionId,
        String      transactionReference,
        LocalDateTime transactionTime,

        // ── Receipt ───────────────────────────────────────────────
        UUID        receiptId,
        String      receiptNumber,

        // ── Station / Operator ────────────────────────────────────
        String      stationName,
        String      operatorName
) {}
