package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.maintenance.DeviceMaintenanceDto;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for Ticket Office Machine (TOM) device maintenance operations.
 */
public interface MaintenanceService {

    /**
     * Retrieve all configured TOM devices for the authenticated operator's station.
     */
    List<DeviceMaintenanceDto> getDevices(String operatorUsername);

    /**
     * Perform health check on a device.
     */
    DeviceMaintenanceDto checkDeviceStatus(UUID deviceId, String operatorUsername);

    /**
     * Diagnostic loop-back test on the card reader.
     */
    DeviceMaintenanceDto testCardReader(UUID deviceId, String operatorUsername);

    /**
     * Diagnostic loop-back test on the QR scanner.
     */
    DeviceMaintenanceDto testQrScanner(UUID deviceId, String operatorUsername);

    /**
     * Print test receipt diagnostic test.
     */
    DeviceMaintenanceDto testPrinter(UUID deviceId, String operatorUsername);

    /**
     * Diagnostic loop-back test on the EDC card terminal.
     */
    DeviceMaintenanceDto testEdc(UUID deviceId, String operatorUsername);
}
