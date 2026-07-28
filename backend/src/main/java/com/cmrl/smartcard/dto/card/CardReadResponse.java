package com.cmrl.smartcard.dto.card;

/**
 * Response returned by the {@code POST /v1/cards/read} endpoint.
 * Simulates a physical card reader scan at the TOM terminal —
 * returns a freshly generated unique card reference number.
 */
public record CardReadResponse(
        /** The generated card reference number, e.g. "CMRL2024001234". */
        String cardReferenceNumber,
        /** ISO-8601 timestamp of when the "read" was performed. */
        String readAt
) {}
