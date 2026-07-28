package com.cmrl.smartcard.dto.block;

import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Response for {@code GET /v1/block/customer-search?mobile=}.
 * Returns customer profile and all ACTIVE cards eligible for blocking.
 */
public record CustomerSearchResponse(
        UUID             customerId,
        String           fullName,
        String           mobileNumber,
        String           email,
        CustomerCategory customerCategory,
        boolean          kycVerified,
        List<CardSummary> activeCards
) {

    public record CardSummary(
            UUID       cardId,
            String     cardNumber,
            CardType   cardType,
            CardStatus cardStatus,
            BigDecimal balance,
            LocalDate  issueDate,
            LocalDate  expiryDate
    ) {}
}
