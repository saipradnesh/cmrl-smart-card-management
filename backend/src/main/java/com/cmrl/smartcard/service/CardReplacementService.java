package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.replacement.CardReplacementRequest;
import com.cmrl.smartcard.dto.replacement.CardReplacementResponse;
import com.cmrl.smartcard.dto.replacement.ReplacementHistoryItem;
import org.springframework.data.domain.Pageable;

/**
 * Service contract for the CMRL card replacement workflow.
 *
 * <h3>Business Rules</h3>
 * <ul>
 *   <li>Only cards with status {@code BLOCKED} are eligible for replacement.</li>
 *   <li>{@code ACTIVE}, {@code EXPIRED}, {@code LOST}, {@code DAMAGED} cards are rejected.</li>
 *   <li>The old card remains in {@code BLOCKED} status for historical records.</li>
 *   <li>The old card's balance is <strong>forfeited</strong> — it is NOT transferred.</li>
 *   <li>A fixed replacement fee of ₹100 is charged.</li>
 *   <li>The new card is issued with an initial balance of ₹100 (equal to the fee paid).</li>
 *   <li>A {@code Payment} record of ₹100 is created for the fee.</li>
 *   <li>A {@code CARD_REPLACEMENT} transaction is linked to the new card.</li>
 *   <li>A receipt is generated showing old card, new card, fee, and initial balance.</li>
 *   <li>All writes execute within a single {@code @Transactional} boundary.</li>
 * </ul>
 */
public interface CardReplacementService {

    /**
     * Generates a unique new card reference number for the replacement card.
     * Simulates reading a blank chip card on the TOM NFC reader.
     */
    CardReadResponse readNewCard();

    /**
     * Executes the card replacement workflow atomically.
     *
     * @param request          validated replacement request
     * @param operatorUsername the authenticated operator's username
     * @return composite response with old card, new card, fee, receipt details
     */
    CardReplacementResponse replaceCard(CardReplacementRequest request, String operatorUsername);

    /**
     * Returns paginated replacement history for a given card number.
     * Queries {@code CARD_REPLACEMENT} transactions linked to the card.
     *
     * @param cardNumber card number of either the old or new card
     * @param pageable   sort / page parameters
     */
    PagedResponse<ReplacementHistoryItem> getReplacementHistory(String cardNumber, Pageable pageable);
}
