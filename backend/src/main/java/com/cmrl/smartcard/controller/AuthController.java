package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.auth.LoginRequest;
import com.cmrl.smartcard.dto.auth.LoginResponse;
import com.cmrl.smartcard.dto.auth.RefreshTokenRequest;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for authentication operations.
 *
 * <p>Base path: {@code /api/v1/auth}</p>
 *
 * <ul>
 *   <li>{@code POST /login}   — authenticate and receive tokens</li>
 *   <li>{@code POST /refresh} — exchange refresh token for new access token</li>
 *   <li>{@code POST /logout}  — client-side token discard (stateless)</li>
 *   <li>{@code GET  /me}      — get authenticated operator's profile</li>
 * </ul>
 */
@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "JWT login, token refresh, and operator profile")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Operator login — returns JWT access and refresh tokens")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh access token using a valid refresh token")
    public ResponseEntity<ApiResponse<LoginResponse>> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {
        LoginResponse response = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed", response));
    }

    /**
     * Logout is handled client-side by discarding the token.
     * This endpoint exists for explicitness and audit logging.
     */
    @PostMapping("/logout")
    @Operation(summary = "Logout — instructs client to discard tokens",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> logout() {
        // Stateless: no server-side session to invalidate.
        // TODO: add token blacklist / Redis invalidation if required.
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    @GetMapping("/me")
    @Operation(summary = "Get the currently authenticated operator's profile",
               security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<LoginResponse.OperatorProfile>> me(
            @AuthenticationPrincipal UserDetails userDetails) {
        LoginResponse.OperatorProfile profile = authService.getProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }
}
