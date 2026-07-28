package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.analysis.AdjustmentRequest;
import com.cmrl.smartcard.dto.analysis.AdjustmentResponse;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse;
import com.cmrl.smartcard.dto.analysis.CardTransactionListResponse;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.service.CardAnalysisService;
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
 * REST controller for the Card Analysis module.
 *
 * <pre>
 * GET  /api/v1/cards/{cardNumber}/analysis        — Full analysis aggregate
 * GET  /api/v1/cards/{cardNumber}/transactions    — Paginated transaction history
 * GET  /api/v1/cards/{cardNumber}/journey         — Simulated journey info
 * POST /api/v1/cards/{cardNumber}/adjust          — Apply balance adjustment
 * </pre>
 */
@RestController
@RequestMapping("/v1/cards")
@RequiredArgsConstructor
@Tag(name = "Card Analysis", description = "CMRL TOM card analysis, journey, and adjustment operations")
@SecurityRequirement(name = "bearerAuth")
public class CardAnalysisController {

    private final CardAnalysisService cardAnalysisService;

    @GetMapping("/{cardNumber}/analysis")
    @Operation(summary = "Get full card analysis — card, customer, balance, journey, recent transactions")
    public ResponseEntity<ApiResponse<CardAnalysisResponse>> getAnalysis(
            @PathVariable String cardNumber) {
        return ResponseEntity.ok(
                ApiResponse.ok(cardAnalysisService.getAnalysis(cardNumber)));
    }

    @GetMapping("/{cardNumber}/transactions")
    @Operation(summary = "Get paginated transaction history for a card")
    public ResponseEntity<ApiResponse<PagedResponse<CardTransactionListResponse>>> getTransactions(
            @PathVariable String cardNumber,
            @RequestParam(defaultValue = "0")                  int    page,
            @RequestParam(defaultValue = "10")                 int    size,
            @RequestParam(defaultValue = "transactionTime")    String sortBy,
            @RequestParam(defaultValue = "DESC")               String direction) {

        Sort sort     = Sort.by(Sort.Direction.fromString(direction), sortBy);
        var  pageable = PageRequest.of(page, size, sort);
        PagedResponse<CardTransactionListResponse> result =
                cardAnalysisService.getTransactions(cardNumber, pageable);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/{cardNumber}/journey")
    @Operation(summary = "Get simulated journey status for a card")
    public ResponseEntity<ApiResponse<CardAnalysisResponse.JourneyInfo>> getJourney(
            @PathVariable String cardNumber) {
        return ResponseEntity.ok(
                ApiResponse.ok(cardAnalysisService.getJourney(cardNumber)));
    }

    @PostMapping("/{cardNumber}/adjust")
    @Operation(summary = "Apply a manual balance adjustment to a card")
    public ResponseEntity<ApiResponse<AdjustmentResponse>> adjust(
            @PathVariable String cardNumber,
            @Valid @RequestBody AdjustmentRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        AdjustmentResponse response =
                cardAnalysisService.adjust(cardNumber, request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Adjustment applied successfully", response));
    }
}
