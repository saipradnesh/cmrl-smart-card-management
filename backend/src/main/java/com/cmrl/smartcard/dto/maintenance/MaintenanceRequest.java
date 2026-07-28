package com.cmrl.smartcard.dto.maintenance;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

/**
 * Request payload for performing device maintenance operations.
 */
public record MaintenanceRequest(
        @NotNull(message = "Device ID is required")
        UUID deviceId
) {
}
