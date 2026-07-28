package com.cmrl.smartcard.service;

import com.cmrl.smartcard.config.JwtProperties;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.dto.auth.LoginRequest;
import com.cmrl.smartcard.dto.auth.LoginResponse;
import com.cmrl.smartcard.dto.auth.RefreshTokenRequest;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.security.JwtService;
import com.cmrl.smartcard.security.OperatorUserDetailsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

/**
 * Handles authentication operations: login, token refresh, profile retrieval.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AuthenticationManager        authenticationManager;
    private final OperatorRepository           operatorRepository;
    private final OperatorUserDetailsService   userDetailsService;
    private final JwtService                   jwtService;
    private final JwtProperties                jwtProperties;

    /**
     * Authenticates an operator and returns JWT tokens with their profile.
     *
     * @throws BadCredentialsException if username/password is invalid
     * @throws DisabledException       if the operator account is inactive
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.username(), request.password()));
        } catch (AuthenticationException ex) {
            log.warn("Login failed for username '{}': {}", request.username(), ex.getMessage());
            throw ex;
        }

        Operator operator = operatorRepository.findByUsername(request.username())
                .orElseThrow(() -> new ResourceNotFoundException("Operator", "username", request.username()));

        UserDetails userDetails = userDetailsService.loadUserByUsername(operator.getUsername());

        Map<String, Object> extraClaims = Map.of(
                "role",       operator.getRole().name(),
                "employeeId", operator.getEmployeeId(),
                "fullName",   operator.getFullName()
        );

        String accessToken  = jwtService.generateAccessToken(userDetails, extraClaims);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        log.info("Operator '{}' logged in successfully", operator.getUsername());

        return new LoginResponse(
                accessToken,
                refreshToken,
                jwtProperties.expirationMs(),
                buildOperatorProfile(operator)
        );
    }

    /**
     * Issues a new access token from a valid refresh token.
     */
    @Transactional(readOnly = true)
    public LoginResponse refreshToken(RefreshTokenRequest request) {
        String username = jwtService.extractUsername(request.refreshToken());
        UserDetails userDetails = userDetailsService.loadUserByUsername(username);

        if (!jwtService.isTokenValid(request.refreshToken(), userDetails)) {
            throw new BadCredentialsException("Refresh token is invalid or expired");
        }

        Operator operator = operatorRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", "username", username));

        Map<String, Object> extraClaims = Map.of(
                "role",       operator.getRole().name(),
                "employeeId", operator.getEmployeeId(),
                "fullName",   operator.getFullName()
        );

        String newAccessToken = jwtService.generateAccessToken(userDetails, extraClaims);

        return new LoginResponse(
                newAccessToken,
                request.refreshToken(),
                jwtProperties.expirationMs(),
                buildOperatorProfile(operator)
        );
    }

    /**
     * Returns the profile of the currently authenticated operator by username.
     */
    @Transactional(readOnly = true)
    public LoginResponse.OperatorProfile getProfile(String username) {
        Operator operator = operatorRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", "username", username));
        return buildOperatorProfile(operator);
    }

    // ── Private helpers ──────────────────────────────────────

    private LoginResponse.OperatorProfile buildOperatorProfile(Operator operator) {
        LoginResponse.StationSummary station = null;
        if (operator.getAssignedStation() != null) {
            station = new LoginResponse.StationSummary(
                    operator.getAssignedStation().getId(),
                    operator.getAssignedStation().getStationCode(),
                    operator.getAssignedStation().getStationName()
            );
        }
        return new LoginResponse.OperatorProfile(
                operator.getId(),
                operator.getEmployeeId(),
                operator.getUsername(),
                operator.getFullName(),
                operator.getRole(),
                operator.getEmail(),
                operator.getMobileNumber(),
                station
        );
    }
}
