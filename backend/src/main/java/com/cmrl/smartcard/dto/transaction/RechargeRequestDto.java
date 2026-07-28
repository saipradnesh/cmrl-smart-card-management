package com.cmrl.smartcard.dto.transaction;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * DTO for a card recharge (top-up) request.
 */
public record RechargeRequestDto(

        @NotBlank(message = "Card number is required")
        String cardNumber,

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "10.00", message = "Minimum recharge amount is ₹10")
        @DecimalMax(value = "3000.00", message = "Maximum recharge amount is ₹3000")
        BigDecimal amount,

        String remarks
) {}
