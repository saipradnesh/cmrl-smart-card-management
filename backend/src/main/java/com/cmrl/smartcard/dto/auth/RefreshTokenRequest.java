package com.cmrl.smartcard.dto.auth;

import jakarta.validation.constraints.NotBlank;

/**
 * Request body for the {@code POST /v1/auth/refresh} endpoint.
 */
public record RefreshTokenRequest(

        @NotBlank(message = "Refresh token is required")
        String refreshToken
) {}
