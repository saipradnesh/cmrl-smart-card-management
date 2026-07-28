package com.cmrl.smartcard.dto.auth;

import com.cmrl.smartcard.domain.operator.OperatorRole;

import java.util.UUID;

/**
 * Response body returned after a successful login.
 *
 * <p>Contains the JWT access token, a refresh token, and a summary of
 * the authenticated operator's profile so the frontend can render
 * operator information without an additional round trip.</p>
 */
public record LoginResponse(
        String accessToken,
        String refreshToken,
        long   expiresIn,
        OperatorProfile operator
) {

    public record OperatorProfile(
            UUID         id,
            String       employeeId,
            String       username,
            String       fullName,
            OperatorRole role,
            String       email,
            String       mobileNumber,
            StationSummary assignedStation
    ) {}

    public record StationSummary(
            UUID   id,
            String stationCode,
            String stationName
    ) {}
}
