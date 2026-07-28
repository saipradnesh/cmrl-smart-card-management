package com.cmrl.smartcard.dto.analysis;

import com.cmrl.smartcard.domain.adjustment.AdjustmentType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Request body for {@code POST /v1/cards/{cardNumber}/adjust}.
 *
 * <p>A positive {@code amount} credits the card balance;
 * a negative amount debits it (e.g. penalty deduction).</p>
 */
public record AdjustmentRequest(

        @NotNull(message = "Adjustment type is required")
        AdjustmentType adjustmentType,

        @NotNull(message = "Adjustment amount is required")
        @DecimalMin(value = "-3000.00", message = "Adjustment cannot be less than -₹3000")
        @DecimalMax(value =  "3000.00", message = "Adjustment cannot exceed ₹3000")
        @Digits(integer = 4, fraction = 2)
        BigDecimal amount,

        @NotBlank(message = "Reason is required")
        @Size(min = 10, max = 1000, message = "Reason must be between 10 and 1000 characters")
        String reason,

        /** Optional penalty code from the AFC system (for TRIP_DEBIT corrections). */
        @Size(max = 50)
        String penaltyCode,

        /** Optional reference ticket / complaint number. */
        @Size(max = 50)
        String referenceTicket
) {}
