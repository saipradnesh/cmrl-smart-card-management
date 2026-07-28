package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.replacement.CardReplacementRequest;
import com.cmrl.smartcard.dto.replacement.CardReplacementResponse;
import com.cmrl.smartcard.dto.replacement.ReplacementHistoryItem;
import com.cmrl.smartcard.service.CardReplacementService;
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
 * REST controller for the CMRL card replacement workflow.
 *
 * <pre>
 * POST /api/v1/cards/read-new                              — Simulate new card NFC read
 * POST /api/v1/cards/replacement                           — Execute card replacement
 * GET  /api/v1/cards/{cardNumber}/replacement-history      — Paginated replacement history
 * </pre>
 */
@RestController
@RequestMapping("/v1/cards")
@RequiredArgsConstructor
@Tag(name = "Card Replacement", description = "CMRL TOM card replacement workflow")
@SecurityRequirement(name = "bearerAuth")
public class CardReplacementController {

    private final CardReplacementService cardReplacementService;

    @PostMapping("/read-new")
    @Operation(summary = "Simulate reading a blank new card — returns a unique replacement card number")
    public ResponseEntity<ApiResponse<CardReadResponse>> readNewCard() {
        return ResponseEntity.ok(
                ApiResponse.ok("New card read successful", cardReplacementService.readNewCard()));
    }

    @PostMapping("/replacement")
    @Operation(summary = "Replace a smart card — transfers balance, deactivates old card atomically")
    public ResponseEntity<ApiResponse<CardReplacementResponse>> replaceCard(
            @Valid @RequestBody CardReplacementRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        CardReplacementResponse response =
                cardReplacementService.replaceCard(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Card replaced successfully", response));
    }

    @GetMapping("/{cardNumber}/replacement-history")
    @Operation(summary = "Get replacement history for a card number")
    public ResponseEntity<ApiResponse<PagedResponse<ReplacementHistoryItem>>> getHistory(
            @PathVariable String cardNumber,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        Sort sort = Sort.by(Sort.Direction.DESC, "transactionTime");
        PagedResponse<ReplacementHistoryItem> result =
                cardReplacementService.getReplacementHistory(
                        cardNumber, PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
