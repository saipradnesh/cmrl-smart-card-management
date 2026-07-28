package com.cmrl.smartcard.dto.block;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.UUID;

/**
 * Request body for {@code POST /v1/block/verify-and-block}.
 * Supplies the OTP to verify and executes the card block atomically on success.
 */
public record VerifyOtpAndBlockRequest(

        @NotNull(message = "OTP ID is required")
        UUID otpId,

        @NotBlank(message = "OTP code is required")
        @Pattern(regexp = "^\\d{6}$", message = "OTP must be exactly 6 digits")
        String otpCode,

        @NotNull(message = "Block reason is required")
        BlockReason blockReason,

        @Size(max = 500)
        String remarks
) {}
