package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.transaction.RechargeRequestDto;
import com.cmrl.smartcard.dto.transaction.TransactionResponseDto;
import com.cmrl.smartcard.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * REST controller for Smart Card transaction endpoints.
 *
 * <p>Base path: {@code /api/v1/transactions}</p>
 */
@RestController
@RequestMapping("/v1/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions", description = "Smart Card transaction operations — recharge, history, inquiry")
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/recharge")
    @Operation(summary = "Recharge (top-up) a Smart Card")
    public ResponseEntity<ApiResponse<TransactionResponseDto>> recharge(
            @Valid @RequestBody RechargeRequestDto request,
            @RequestHeader(value = "X-Operator-Id", defaultValue = "SYSTEM") String operatorId) {
        TransactionResponseDto result = transactionService.recharge(request, operatorId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Recharge successful", result));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get transaction by ID")
    public ResponseEntity<ApiResponse<TransactionResponseDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(transactionService.findById(id)));
    }

    @GetMapping("/reference/{referenceNumber}")
    @Operation(summary = "Get transaction by reference number")
    public ResponseEntity<ApiResponse<TransactionResponseDto>> getByReference(
            @PathVariable String referenceNumber) {
        return ResponseEntity.ok(ApiResponse.ok(transactionService.findByReferenceNumber(referenceNumber)));
    }

    @GetMapping("/card/{smartCardId}")
    @Operation(summary = "List transactions for a Smart Card (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponseDto>>> getByCard(
            @PathVariable UUID smartCardId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Sort sort = Sort.by(Sort.Direction.DESC, "transactionTime");
        PagedResponse<TransactionResponseDto> response =
                transactionService.findByCard(smartCardId, PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/date-range")
    @Operation(summary = "List transactions within a date range (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponseDto>>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Sort sort = Sort.by(Sort.Direction.DESC, "transactionTime");
        PagedResponse<TransactionResponseDto> response =
                transactionService.findByDateRange(from, to, PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
