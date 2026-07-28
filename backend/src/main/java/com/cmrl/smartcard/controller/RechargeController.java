package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.recharge.RechargeHistoryItem;
import com.cmrl.smartcard.dto.recharge.RechargeReceiptResponse;
import com.cmrl.smartcard.dto.recharge.RechargeRequest;
import com.cmrl.smartcard.dto.recharge.RechargeResponse;
import com.cmrl.smartcard.service.RechargeService;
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
 * REST controller for the CMRL stored-value recharge workflow.
 *
 * <pre>
 * POST /api/v1/recharge                          — Recharge a card
 * GET  /api/v1/recharge/history/{cardNumber}     — Recharge history
 * GET  /api/v1/recharge/receipt/{receiptNumber}  — Fetch receipt
 * </pre>
 *
 * <p>Card lookup and read-card are handled by {@link CardIssuanceController}
 * at {@code GET /api/v1/cards/{cardNumber}} and
 * {@code POST /api/v1/cards/read} respectively.</p>
 */
@RestController
@RequestMapping("/v1/recharge")
@RequiredArgsConstructor
@Tag(name = "Recharge", description = "CMRL TOM stored-value recharge workflow")
@SecurityRequirement(name = "bearerAuth")
public class RechargeController {

    private final RechargeService rechargeService;

    /**
     * Processes a stored-value recharge on a smart card.
     * Validates card status, updates balance, and creates
     * Transaction, Payment, and Receipt records atomically.
     */
    @PostMapping
    @Operation(summary = "Recharge a smart card")
    public ResponseEntity<ApiResponse<RechargeResponse>> recharge(
            @Valid @RequestBody RechargeRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        RechargeResponse response =
                rechargeService.recharge(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Recharge successful", response));
    }

    /**
     * Returns the paginated recharge history for a given card.
     */
    @GetMapping("/history/{cardNumber}")
    @Operation(summary = "Get recharge history for a card")
    public ResponseEntity<ApiResponse<PagedResponse<RechargeHistoryItem>>> getHistory(
            @PathVariable String cardNumber,
            @RequestParam(defaultValue = "0")    int page,
            @RequestParam(defaultValue = "20")   int size) {

        Sort sort = Sort.by(Sort.Direction.DESC, "transactionTime");
        PagedResponse<RechargeHistoryItem> result =
                rechargeService.getHistory(cardNumber, PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    /**
     * Returns the full receipt detail for reprinting or display.
     */
    @GetMapping("/receipt/{receiptNumber}")
    @Operation(summary = "Get recharge receipt by receipt number")
    public ResponseEntity<ApiResponse<RechargeReceiptResponse>> getReceipt(
            @PathVariable String receiptNumber) {

        return ResponseEntity.ok(
                ApiResponse.ok(rechargeService.getReceipt(receiptNumber)));
    }
}
