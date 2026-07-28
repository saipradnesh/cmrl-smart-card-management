package com.cmrl.smartcard.dto.block;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Request body for {@code POST /v1/block/generate-otp}.
 * Specifies the card to block and the reason.
 */
public record GenerateOtpRequest(

        @NotNull(message = "Card ID is required")
        UUID cardId,

        @NotNull(message = "Block reason is required")
        BlockReason blockReason,

        @Size(max = 500, message = "Remarks must not exceed 500 characters")
        String remarks
) {}
