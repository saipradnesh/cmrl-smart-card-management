package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.recharge.RechargeHistoryItem;
import com.cmrl.smartcard.dto.recharge.RechargeReceiptResponse;
import com.cmrl.smartcard.dto.recharge.RechargeRequest;
import com.cmrl.smartcard.dto.recharge.RechargeResponse;
import org.springframework.data.domain.Pageable;

/**
 * Service contract for the stored-value recharge workflow.
 */
public interface RechargeService {

    /**
     * Performs a recharge on the given smart card.
     *
     * <p>Validates card status, updates the card balance, creates a
     * {@code RECHARGE} transaction, creates a {@code Payment} record,
     * and issues a receipt — all in one atomic transaction.</p>
     *
     * @param request          validated recharge request
     * @param operatorUsername username of the authenticated operator
     */
    RechargeResponse recharge(RechargeRequest request, String operatorUsername);

    /**
     * Returns the paginated recharge history for a card.
     *
     * @param cardNumber the card to query
     * @param pageable   sort and page parameters
     */
    PagedResponse<RechargeHistoryItem> getHistory(String cardNumber, Pageable pageable);

    /**
     * Returns the full receipt detail for a specific receipt number.
     *
     * @param receiptNumber the receipt number (e.g. RCP-2024-00000001)
     */
    RechargeReceiptResponse getReceipt(String receiptNumber);
}
