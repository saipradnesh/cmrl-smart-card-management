package com.cmrl.smartcard.dto.replacement;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Request body for {@code POST /v1/cards/replacement}.
 *
 * <p>Specifies the old card to be replaced, the pre-generated new card
 * reference number (obtained via {@code POST /v1/cards/read-new}),
 * the replacement reason, and optional remarks.</p>
 */
public record CardReplacementRequest(

        @NotBlank(message = "Old card number is required")
        @Size(max = 20)
        String oldCardNumber,

        @NotBlank(message = "New card reference number is required — use Read New Card first")
        @Size(max = 20)
        String newCardNumber,

        @NotNull(message = "Replacement reason is required")
        ReplacementReason reason,

        @Size(max = 500, message = "Remarks must not exceed 500 characters")
        String remarks
) {}
