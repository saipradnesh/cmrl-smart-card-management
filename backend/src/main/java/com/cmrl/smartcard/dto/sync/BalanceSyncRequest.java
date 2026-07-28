package com.cmrl.smartcard.dto.sync;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request body for {@code POST /v1/sync/execute}.
 */
public record BalanceSyncRequest(

        @NotBlank(message = "Card number is required")
        @Size(max = 20)
        String cardNumber
) {}
