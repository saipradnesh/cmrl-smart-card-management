package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncInfoResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncRequest;
import com.cmrl.smartcard.dto.sync.BalanceSyncResponse;
import com.cmrl.smartcard.dto.sync.SyncHistoryItem;
import org.springframework.data.domain.Pageable;

/**
 * Service contract for the CMRL Balance Sync workflow.
 *
 * <h3>Business Rules</h3>
 * <ul>
 *   <li>Only ACTIVE cards can be synchronised.</li>
 *   <li>Maximum chip balance is ₹2000.</li>
 *   <li>Transfer amount = min(hostBalance, availableChipCapacity).</li>
 *   <li>Throws if hostBalance is ₹0 or chip is already at ₹2000.</li>
 *   <li>Entire sync (card update + transaction + receipt) is atomic.</li>
 * </ul>
 */
public interface BalanceSyncService {

    /**
     * Returns chip balance, host balance, and sync preview for a card.
     * Does NOT modify any data.
     */
    BalanceSyncInfoResponse getCardSyncInfo(String cardNumber);

    /**
     * Executes balance synchronisation atomically.
     */
    BalanceSyncResponse executeSync(BalanceSyncRequest request, String operatorUsername);

    /**
     * Returns paginated sync history for a card.
     */
    PagedResponse<SyncHistoryItem> getSyncHistory(String cardNumber, Pageable pageable);
}
