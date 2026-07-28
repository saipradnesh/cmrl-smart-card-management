package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.block.CardBlockResponse;
import com.cmrl.smartcard.dto.block.CustomerSearchResponse;
import com.cmrl.smartcard.dto.block.GenerateOtpRequest;
import com.cmrl.smartcard.dto.block.GenerateOtpResponse;
import com.cmrl.smartcard.dto.block.VerifyOtpAndBlockRequest;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.service.CardBlockService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for the CMRL card-block workflow.
 *
 * <pre>
 * GET  /api/v1/block/customer-search?mobile=   — Search customer by mobile
 * POST /api/v1/block/generate-otp              — Generate and simulate SMS OTP
 * POST /api/v1/block/verify-and-block          — Verify OTP and block card atomically
 * </pre>
 */
@RestController
@RequestMapping("/v1/block")
@RequiredArgsConstructor
@Validated
@Tag(name = "Card Block", description = "CMRL TOM OTP-based card blocking workflow")
@SecurityRequirement(name = "bearerAuth")
public class CardBlockController {

    private final CardBlockService cardBlockService;

    @GetMapping("/customer-search")
    @Operation(summary = "Search customer by mobile number — returns active cards")
    public ResponseEntity<ApiResponse<CustomerSearchResponse>> searchCustomer(
            @RequestParam
            @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
            String mobile) {

        return ResponseEntity.ok(
                ApiResponse.ok(cardBlockService.searchCustomer(mobile)));
    }

    @PostMapping("/generate-otp")
    @Operation(summary = "Generate OTP for card blocking — simulates SMS delivery")
    public ResponseEntity<ApiResponse<GenerateOtpResponse>> generateOtp(
            @Valid @RequestBody GenerateOtpRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        GenerateOtpResponse response =
                cardBlockService.generateOtp(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("OTP generated and sent", response));
    }

    @PostMapping("/verify-and-block")
    @Operation(summary = "Verify OTP and block the card — fully atomic operation")
    public ResponseEntity<ApiResponse<CardBlockResponse>> verifyAndBlock(
            @Valid @RequestBody VerifyOtpAndBlockRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        CardBlockResponse response =
                cardBlockService.verifyOtpAndBlock(request, userDetails.getUsername());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Card blocked successfully", response));
    }
}
