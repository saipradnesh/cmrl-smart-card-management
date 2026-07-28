package com.cmrl.smartcard.dto.block;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a successful OTP generation.
 *
 * <p>In development mode the {@code otpCode} field is populated so operators
 * can test without an SMS gateway. In production it must be {@code null}.</p>
 */
public record GenerateOtpResponse(
        UUID          otpId,
        String        maskedMobile,
        LocalDateTime expiresAt,
        int           ttlMinutes,
        /**
         * OTP value — only present in dev/default profile.
         * Always {@code null} in production.
         */
        String        otpCode
) {}
