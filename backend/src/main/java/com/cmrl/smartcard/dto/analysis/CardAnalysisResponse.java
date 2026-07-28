package com.cmrl.smartcard.dto.analysis;

import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.customer.Gender;
import com.cmrl.smartcard.domain.customer.IdType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Composite analysis response aggregating card, customer, balance,
 * journey, and last-10-transactions into one payload.
 *
 * <p>Returned by {@code GET /v1/cards/{cardNumber}/analysis}.</p>
 */
public record CardAnalysisResponse(

        // ── Card core ─────────────────────────────────────────────
        CardInfo        card,

        // ── Customer profile (null for anonymous cards) ───────────
        CustomerInfo    customer,

        // ── Balance comparison (chip == host in software model) ───
        BalanceInfo     balance,

        // ── Simulated journey (last open trip) ────────────────────
        JourneyInfo     journey,

        // ── Last 10 transactions ──────────────────────────────────
        List<TransactionItem> recentTransactions
) {

    // ── Nested records ────────────────────────────────────────────

    public record CardInfo(
            UUID        cardId,
            String      cardNumber,
            CardType    cardType,
            CardStatus  cardStatus,
            LocalDate   issueDate,
            LocalDate   expiryDate,
            String      holderName,
            String      mobileNumber,
            String      email,
            Long        tripCount,
            BigDecimal  totalRecharged,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            boolean     isExpired,
            int         daysToExpiry
    ) {}

    public record CustomerInfo(
            UUID             customerId,
            String           firstName,
            String           lastName,
            Gender           gender,
            LocalDate        dateOfBirth,
            String           mobileNumber,
            String           email,
            CustomerCategory customerCategory,
            IdType           idType,
            String           idNumber,
            boolean          kycVerified,
            LocalDateTime    kycVerifiedAt
    ) {}

    public record BalanceInfo(
            /** Chip balance — the authoritative stored-value balance. */
            BigDecimal  chipBalance,
            /**
             * Host (server-side) balance — in a software-only system
             * this equals chipBalance. In a real AFC system these may diverge.
             */
            BigDecimal  hostBalance,
            /** Difference: chipBalance - hostBalance (0 in software mode). */
            BigDecimal  balanceDifference,
            boolean     inSync,
            BigDecimal  totalRecharged,
            BigDecimal  totalSpent
    ) {}

    public record JourneyInfo(
            JourneyStatus  journeyStatus,
            String         entryStationCode,
            String         entryStationName,
            LocalDateTime  entryTime,
            String         exitStationCode,
            String         exitStationName,
            LocalDateTime  exitTime,
            BigDecimal     fareCharged,
            String         journeyReference
    ) {}

    public record TransactionItem(
            UUID              id,
            String            referenceNumber,
            TransactionType   transactionType,
            BigDecimal        amount,
            BigDecimal        balanceBefore,
            BigDecimal        balanceAfter,
            String            stationName,
            String            operatorName,
            LocalDateTime     transactionTime,
            TransactionStatus status,
            String            remarks
    ) {}

    public enum JourneyStatus {
        /** Card is currently inside the system (tapped in, not yet tapped out). */
        IN_JOURNEY,
        /** Last journey completed normally. */
        COMPLETED,
        /** No journey record found — card has never been used for travel. */
        NO_JOURNEY,
        /** Journey was incomplete (entry without exit — possible penalty applicable). */
        INCOMPLETE
    }
}
