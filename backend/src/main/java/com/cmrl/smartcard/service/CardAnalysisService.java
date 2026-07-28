package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.analysis.AdjustmentRequest;
import com.cmrl.smartcard.dto.analysis.AdjustmentResponse;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse;
import com.cmrl.smartcard.dto.analysis.CardTransactionListResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import org.springframework.data.domain.Pageable;

/**
 * Service contract for the Card Analysis module.
 */
public interface CardAnalysisService {

    /**
     * Returns a full analysis aggregate: card info, customer profile,
     * chip/host balance comparison, simulated journey, and last 10 transactions.
     *
     * @param cardNumber the card to analyse
     */
    CardAnalysisResponse getAnalysis(String cardNumber);

    /**
     * Returns the paginated transaction history for a card.
     *
     * @param cardNumber the card to query
     * @param pageable   sort / page parameters
     */
    PagedResponse<CardTransactionListResponse> getTransactions(String cardNumber, Pageable pageable);

    /**
     * Returns the simulated journey information for a card.
     *
     * @param cardNumber the card to query
     */
    CardAnalysisResponse.JourneyInfo getJourney(String cardNumber);

    /**
     * Applies a manual balance adjustment to the card.
     *
     * @param cardNumber       the card to adjust
     * @param request          validated adjustment request
     * @param operatorUsername the authenticated operator performing the adjustment
     */
    AdjustmentResponse adjust(String cardNumber, AdjustmentRequest request, String operatorUsername);
}
