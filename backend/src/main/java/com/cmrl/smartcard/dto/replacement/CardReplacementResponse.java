package com.cmrl.smartcard.dto.replacement;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a successful CMRL card replacement.
 *
 * <p>Key business values surfaced:
 * <ul>
 *   <li>{@code replacementFee} — fixed ₹100 charged for replacement.</li>
 *   <li>{@code forfeitedBalance} — old card balance that is forfeited (not transferred).</li>
 *   <li>{@code newCard.balance} — always ₹100 (initial balance on the new card).</li>
 *   <li>{@code oldCard.cardStatus} — remains BLOCKED.</li>
 * </ul>
 * </p>
 */
public record CardReplacementResponse(

        // ── Old card snapshot ─────────────────────────────────────
        OldCardInfo    oldCard,

        // ── New card snapshot ─────────────────────────────────────
        NewCardInfo    newCard,

        // ── Customer ──────────────────────────────────────────────
        UUID           customerId,
        String         holderName,
        String         mobileNumber,

        // ── Replacement metadata ──────────────────────────────────
        ReplacementReason reason,
        String         remarks,

        /** Fixed replacement fee charged — ₹100. */
        BigDecimal     replacementFee,

        /** Balance that was on the old card and is now forfeited. */
        BigDecimal     forfeitedBalance,

        // ── Transaction ───────────────────────────────────────────
        UUID           transactionId,
        String         referenceNumber,
        LocalDateTime  transactionTime,

        // ── Receipt ───────────────────────────────────────────────
        String         receiptNumber,

        // ── Operator / Station ────────────────────────────────────
        String         operatorName,
        String         stationName
) {

    public record OldCardInfo(
            UUID       cardId,
            String     cardNumber,
            CardType   cardType,
            /** Remains BLOCKED. */
            CardStatus cardStatus,
            /** The forfeited balance — zeroed on the record for audit. */
            BigDecimal forfeitedBalance,
            LocalDate  issueDate,
            LocalDate  expiryDate
    ) {}

    public record NewCardInfo(
            UUID       cardId,
            String     cardNumber,
            CardType   cardType,
            CardStatus cardStatus,
            /** Initial balance = ₹100 (replacement fee converted to balance). */
            BigDecimal balance,
            LocalDate  issueDate,
            LocalDate  expiryDate
    ) {}
}
