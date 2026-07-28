package com.cmrl.smartcard.dto.maintenance;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data transfer object representing device maintenance status information.
 */
public record DeviceMaintenanceDto(
        UUID id,
        String deviceCode,
        String serialNumber,
        String deviceType,
        String deviceStatus,
        String manufacturer,
        String modelNumber,
        String firmwareVersion,
        String softwareVersion,
        LocalDateTime lastOnlineAt
) {
}
