package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.shift.EosReportResponse;
import com.cmrl.smartcard.dto.shift.ShiftCloseRequest;
import com.cmrl.smartcard.dto.shift.ShiftCloseResponse;
import com.cmrl.smartcard.dto.shift.ShiftSummaryResponse;
import com.cmrl.smartcard.service.ShiftService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for CMRL TOM Shift management and End Of Shift (EOS) actions.
 */
@RestController
@RequestMapping("/v1/shifts")
@RequiredArgsConstructor
@Tag(name = "Shifts", description = "CMRL TOM Shift management and EOS module")
@SecurityRequirement(name = "bearerAuth")
public class ShiftController {

    private final ShiftService shiftService;

    /**
     * Retrieves the basic information of the currently active shift.
     *
     * @param userDetails the authenticated user details
     * @return response envelope containing shift summary
     */
    @GetMapping("/current")
    @Operation(summary = "Get the current active shift basic info")
    public ResponseEntity<ApiResponse<ShiftSummaryResponse>> getCurrentShift(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(shiftService.getCurrentShift(userDetails.getUsername())));
    }

    /**
     * Aggregates the transactional details and payment mode breakdown for the shift.
     *
     * @param userDetails the authenticated user details
     * @return response envelope containing aggregated shift summary
     */
    @GetMapping("/current/summary")
    @Operation(summary = "Retrieve transaction summaries and payment totals for current shift")
    public ResponseEntity<ApiResponse<ShiftSummaryResponse>> getShiftSummary(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(shiftService.getShiftSummary(userDetails.getUsername())));
    }

    /**
     * Closes the active shift and performs final financial cash reconciliation.
     *
     * @param request the shift close request containing actual cash details
     * @param userDetails the authenticated user details
     * @return response envelope containing details of closed shift
     */
    @PostMapping("/current/close")
    @Operation(summary = "Reconcile cash and close the current shift")
    public ResponseEntity<ApiResponse<ShiftCloseResponse>> closeShift(
            @Valid @RequestBody ShiftCloseRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(shiftService.closeShift(request, userDetails.getUsername())));
    }

    /**
     * Generates or retrieves the End of Shift audit report for a specified shift.
     *
     * @param shiftId the unique shift identifier
     * @param userDetails the authenticated user details
     * @return response envelope containing shift audit report
     */
    @GetMapping("/{shiftId}/report")
    @Operation(summary = "Retrieve the End Of Shift report by shift ID")
    public ResponseEntity<ApiResponse<EosReportResponse>> getEosReport(
            @PathVariable UUID shiftId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(shiftService.getEosReport(shiftId, userDetails.getUsername())));
    }
}
