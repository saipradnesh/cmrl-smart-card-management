package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.card.CardDetailResponse;
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.card.IssueCardRequest;
import com.cmrl.smartcard.dto.card.IssueCardResponse;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.service.CardIssuanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for the CMRL card-issuance workflow.
 *
 * <pre>
 * POST /api/v1/cards/read              — Simulate card reader scan
 * POST /api/v1/cards/issue             — Issue new smart card
 * GET  /api/v1/cards/{cardNumber}      — Get card details by card number
 * </pre>
 */
@RestController
@RequestMapping("/v1/cards")
@RequiredArgsConstructor
@Tag(name = "Card Issuance", description = "CMRL TOM card issuance workflow")
@SecurityRequirement(name = "bearerAuth")
public class CardIssuanceController {

    private final CardIssuanceService cardIssuanceService;

    /**
     * Simulates a physical card reader scan at the TOM terminal.
     * Returns a freshly generated unique card reference number that
     * the operator will use when filling the issuance form.
     */
    @PostMapping("/read")
    @Operation(summary = "Read blank card — generates a unique card reference number")
    public ResponseEntity<ApiResponse<CardReadResponse>> readCard() {
        CardReadResponse response = cardIssuanceService.readCard();
        return ResponseEntity.ok(ApiResponse.ok("Card read successful", response));
    }

    /**
     * Issues a new smart card.
     * Creates Customer, SmartCard, CARD_ISSUANCE Transaction, and Receipt atomically.
     */
    @PostMapping("/issue")
    @Operation(summary = "Issue a new smart card — full TOM workflow")
    public ResponseEntity<ApiResponse<IssueCardResponse>> issueCard(
            @Valid @RequestBody IssueCardRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        IssueCardResponse response =
                cardIssuanceService.issueCard(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Smart card issued successfully", response));
    }

    /**
     * Retrieves full card details by card number.
     * Used for card inquiry and the Review screen.
     */
    @GetMapping("/{cardNumber}")
    @Operation(summary = "Get card details by card number")
    public ResponseEntity<ApiResponse<CardDetailResponse>> getCard(
            @PathVariable String cardNumber) {
        return ResponseEntity.ok(
                ApiResponse.ok(cardIssuanceService.getCardByNumber(cardNumber)));
    }
}
