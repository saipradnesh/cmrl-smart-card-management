package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.card.CardDetailResponse;
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.card.IssueCardRequest;
import com.cmrl.smartcard.dto.card.IssueCardResponse;

/**
 * Service contract for the card-issuance workflow.
 *
 * <ol>
 *   <li>{@link #readCard()} — simulates a physical card reader scan
 *       and returns a fresh card reference number.</li>
 *   <li>{@link #issueCard(IssueCardRequest, String)} — validates the
 *       request, creates Customer + SmartCard + CARD_ISSUANCE transaction
 *       + Receipt in a single atomic operation.</li>
 *   <li>{@link #getCardByNumber(String)} — retrieves full card details
 *       including linked customer information.</li>
 * </ol>
 */
public interface CardIssuanceService {

    /**
     * Simulates a TOM card reader scan.
     * Generates and returns a unique card reference number.
     */
    CardReadResponse readCard();

    /**
     * Issues a new smart card following the CMRL TOM workflow.
     *
     * @param request    validated request body from the operator form
     * @param operatorUsername the authenticated operator's username
     * @return issuance response with card, customer, transaction, and receipt details
     */
    IssueCardResponse issueCard(IssueCardRequest request, String operatorUsername);

    /**
     * Retrieves full card details by card number.
     *
     * @param cardNumber the card number printed on the physical card
     */
    CardDetailResponse getCardByNumber(String cardNumber);
}
