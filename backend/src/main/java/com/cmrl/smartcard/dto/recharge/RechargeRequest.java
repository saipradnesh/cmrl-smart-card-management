package com.cmrl.smartcard.dto.recharge;

import com.cmrl.smartcard.domain.payment.PaymentMode;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Request body for {@code POST /v1/recharge}.
 *
 * <p>Captures the card number to recharge, the exact amount,
 * the payment mode used by the customer, and optional cash-handling fields.</p>
 */
public record RechargeRequest(

        @NotBlank(message = "Card number is required")
        @Size(max = 20)
        String cardNumber,

        @NotNull(message = "Recharge amount is required")
        @DecimalMin(value = "10.00",   message = "Minimum recharge amount is ₹10")
        @DecimalMax(value = "3000.00", message = "Maximum recharge amount is ₹3000")
        @Digits(integer = 4, fraction = 2)
        BigDecimal amount,

        @NotNull(message = "Payment mode is required")
        PaymentMode paymentMode,

        /**
         * Cash tendered by the customer — mandatory when paymentMode = CASH.
         * Must be >= amount.
         */
        @Digits(integer = 4, fraction = 2)
        BigDecimal tenderedAmount,

        /** UPI reference / card terminal auth code — for non-cash modes. */
        @Size(max = 100)
        String gatewayTransactionId,

        @Size(max = 500)
        String remarks
) {}
