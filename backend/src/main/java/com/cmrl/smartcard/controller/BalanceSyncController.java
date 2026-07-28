package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncInfoResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncRequest;
import com.cmrl.smartcard.dto.sync.BalanceSyncResponse;
import com.cmrl.smartcard.dto.sync.SyncHistoryItem;
import com.cmrl.smartcard.service.BalanceSyncService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for the Balance Sync workflow.
 *
 * <pre>
 * GET  /api/v1/sync/card-info?cardNumber=       — Get chip/host balance info
 * POST /api/v1/sync/execute                     — Execute synchronisation
 * GET  /api/v1/sync/history/{cardNumber}        — Sync history for a card
 * </pre>
 */
@RestController
@RequestMapping("/v1/sync")
@RequiredArgsConstructor
@Tag(name = "Balance Sync", description = "CMRL TOM chip-to-host balance synchronisation")
@SecurityRequirement(name = "bearerAuth")
public class BalanceSyncController {

    private final BalanceSyncService balanceSyncService;

    @GetMapping("/card-info")
    @Operation(summary = "Get chip balance, host balance and sync preview for a card")
    public ResponseEntity<ApiResponse<BalanceSyncInfoResponse>> getCardInfo(
            @RequestParam String cardNumber) {
        return ResponseEntity.ok(
                ApiResponse.ok(balanceSyncService.getCardSyncInfo(cardNumber)));
    }

    @PostMapping("/execute")
    @Operation(summary = "Execute balance synchronisation — transfers host balance to chip")
    public ResponseEntity<ApiResponse<BalanceSyncResponse>> executeSync(
            @Valid @RequestBody BalanceSyncRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        BalanceSyncResponse response =
                balanceSyncService.executeSync(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Balance synchronised successfully", response));
    }

    @GetMapping("/history/{cardNumber}")
    @Operation(summary = "Get balance sync history for a card")
    public ResponseEntity<ApiResponse<PagedResponse<SyncHistoryItem>>> getHistory(
            @PathVariable String cardNumber,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        Sort sort = Sort.by(Sort.Direction.DESC, "transactionTime");
        return ResponseEntity.ok(ApiResponse.ok(
                balanceSyncService.getSyncHistory(cardNumber, PageRequest.of(page, size, sort))));
    }
}
