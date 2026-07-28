package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.maintenance.DeviceMaintenanceDto;
import com.cmrl.smartcard.dto.maintenance.MaintenanceRequest;
import com.cmrl.smartcard.service.MaintenanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST controller for Ticket Office Machine (TOM) device maintenance operations.
 */
@RestController
@RequestMapping("/v1/maintenance")
@RequiredArgsConstructor
@Tag(name = "Maintenance", description = "CMRL TOM device maintenance diagnostic workflows")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasAnyRole('STATION_SUPERVISOR', 'ADMIN')")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;


    @GetMapping("/devices")
    @Operation(summary = "Get configured peripheral devices for the station")
    public ResponseEntity<ApiResponse<List<DeviceMaintenanceDto>>> getDevices(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<DeviceMaintenanceDto> devices = maintenanceService.getDevices(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(devices));
    }

    @PostMapping("/devices/check")
    @Operation(summary = "Check hardware device status")
    public ResponseEntity<ApiResponse<DeviceMaintenanceDto>> checkDeviceStatus(
            @Valid @RequestBody MaintenanceRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeviceMaintenanceDto result = maintenanceService.checkDeviceStatus(request.deviceId(), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Status check completed successfully", result));
    }

    @PostMapping("/card-reader/test")
    @Operation(summary = "Test card reader diagnostic check")
    public ResponseEntity<ApiResponse<DeviceMaintenanceDto>> testCardReader(
            @Valid @RequestBody MaintenanceRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeviceMaintenanceDto result = maintenanceService.testCardReader(request.deviceId(), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Card reader diagnostic test completed successfully", result));
    }

    @PostMapping("/qr-scanner/test")
    @Operation(summary = "Test QR scanner diagnostic check")
    public ResponseEntity<ApiResponse<DeviceMaintenanceDto>> testQrScanner(
            @Valid @RequestBody MaintenanceRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeviceMaintenanceDto result = maintenanceService.testQrScanner(request.deviceId(), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("QR scanner diagnostic test completed successfully", result));
    }

    @PostMapping("/printer/test")
    @Operation(summary = "Test printer diagnostic check")
    public ResponseEntity<ApiResponse<DeviceMaintenanceDto>> testPrinter(
            @Valid @RequestBody MaintenanceRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeviceMaintenanceDto result = maintenanceService.testPrinter(request.deviceId(), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Printer diagnostic test completed successfully", result));
    }

    @PostMapping("/edc/test")
    @Operation(summary = "Test EDC terminal diagnostic check")
    public ResponseEntity<ApiResponse<DeviceMaintenanceDto>> testEdc(
            @Valid @RequestBody MaintenanceRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeviceMaintenanceDto result = maintenanceService.testEdc(request.deviceId(), userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("EDC terminal diagnostic test completed successfully", result));
    }
}
