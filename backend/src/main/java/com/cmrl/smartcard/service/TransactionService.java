package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.transaction.RechargeRequestDto;
import com.cmrl.smartcard.dto.transaction.TransactionResponseDto;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service contract for Smart Card transaction operations.
 */
public interface TransactionService {

    TransactionResponseDto recharge(RechargeRequestDto request, String operatorId);

    TransactionResponseDto findById(UUID id);

    TransactionResponseDto findByReferenceNumber(String referenceNumber);

    PagedResponse<TransactionResponseDto> findByCard(UUID smartCardId, Pageable pageable);

    PagedResponse<TransactionResponseDto> findByDateRange(
            LocalDateTime from, LocalDateTime to, Pageable pageable);
}
