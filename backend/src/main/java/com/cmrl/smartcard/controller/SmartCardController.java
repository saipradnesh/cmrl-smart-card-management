package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.smartcard.SmartCardRequestDto;
import com.cmrl.smartcard.dto.smartcard.SmartCardResponseDto;
import com.cmrl.smartcard.service.SmartCardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for Smart Card management endpoints.
 *
 * <p>Base path: {@code /api/v1/smart-cards}</p>
 */
@RestController
@RequestMapping("/v1/smart-cards")
@RequiredArgsConstructor
@Tag(name = "Smart Cards", description = "CRUD and lifecycle operations for CMRL Smart Cards")
public class SmartCardController {

    private final SmartCardService smartCardService;

    @PostMapping
    @Operation(summary = "Issue a new Smart Card")
    public ResponseEntity<ApiResponse<SmartCardResponseDto>> issueCard(
            @Valid @RequestBody SmartCardRequestDto request) {
        SmartCardResponseDto card = smartCardService.issueCard(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Smart card issued successfully", card));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Smart Card by ID")
    public ResponseEntity<ApiResponse<SmartCardResponseDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(smartCardService.findById(id)));
    }

    @GetMapping("/number/{cardNumber}")
    @Operation(summary = "Get Smart Card by card number")
    public ResponseEntity<ApiResponse<SmartCardResponseDto>> getByCardNumber(
            @PathVariable String cardNumber) {
        return ResponseEntity.ok(ApiResponse.ok(smartCardService.findByCardNumber(cardNumber)));
    }

    @GetMapping
    @Operation(summary = "List all Smart Cards (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<SmartCardResponseDto>>> listAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        Sort sort = Sort.by(Sort.Direction.fromString(direction), sortBy);
        PagedResponse<SmartCardResponseDto> response =
                smartCardService.findAll(PageRequest.of(page, size, sort));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update Smart Card details")
    public ResponseEntity<ApiResponse<SmartCardResponseDto>> updateCard(
            @PathVariable UUID id,
            @Valid @RequestBody SmartCardRequestDto request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Smart card updated", smartCardService.updateCard(id, request)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update Smart Card status")
    public ResponseEntity<ApiResponse<SmartCardResponseDto>> updateStatus(
            @PathVariable UUID id,
            @RequestParam CardStatus status) {
        return ResponseEntity.ok(
                ApiResponse.ok("Status updated", smartCardService.updateStatus(id, status)));
    }

    @PatchMapping("/{id}/block")
    @Operation(summary = "Block a Smart Card")
    public ResponseEntity<ApiResponse<Void>> blockCard(
            @PathVariable UUID id,
            @RequestParam(required = false) String reason) {
        smartCardService.blockCard(id, reason);
        return ResponseEntity.ok(ApiResponse.ok("Card blocked", null));
    }

    @PatchMapping("/{id}/unblock")
    @Operation(summary = "Unblock a Smart Card")
    public ResponseEntity<ApiResponse<Void>> unblockCard(@PathVariable UUID id) {
        smartCardService.unblockCard(id);
        return ResponseEntity.ok(ApiResponse.ok("Card unblocked", null));
    }
}
