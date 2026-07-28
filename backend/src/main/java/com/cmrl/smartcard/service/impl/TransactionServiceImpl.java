package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.transaction.RechargeRequestDto;
import com.cmrl.smartcard.dto.transaction.TransactionResponseDto;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.TransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Implementation of {@link TransactionService} — transaction lookup and history.
 *
 * <p>Recharge operations are handled by the dedicated {@link RechargeServiceImpl}.
 * This service covers read-only transaction queries used by listing pages.</p>
 */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final SmartCardRepository   smartCardRepository;

    @Override
    public TransactionResponseDto recharge(RechargeRequestDto request, String operatorId) {
        throw new UnsupportedOperationException(
                "Use POST /v1/recharge (RechargeController) instead.");
    }

    @Override
    public TransactionResponseDto findById(UUID id) {
        Transaction txn = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Transaction", "id", id.toString()));
        return toDto(txn);
    }

    @Override
    public TransactionResponseDto findByReferenceNumber(String referenceNumber) {
        Transaction txn = transactionRepository.findByReferenceNumber(referenceNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Transaction", "referenceNumber", referenceNumber));
        return toDto(txn);
    }

    @Override
    public PagedResponse<TransactionResponseDto> findByCard(UUID smartCardId, Pageable pageable) {
        // Verify card exists first
        smartCardRepository.findById(smartCardId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "id", smartCardId.toString()));

        Page<TransactionResponseDto> page =
                transactionRepository.findBySmartCardId(smartCardId, pageable).map(this::toDto);
        return PagedResponse.from(page);
    }

    @Override
    public PagedResponse<TransactionResponseDto> findByDateRange(
            LocalDateTime from, LocalDateTime to, Pageable pageable) {
        Page<TransactionResponseDto> page =
                transactionRepository.findByTransactionTimeBetween(from, to, pageable)
                        .map(this::toDto);
        return PagedResponse.from(page);
    }

    // ── Mapper ────────────────────────────────────────────────

    private TransactionResponseDto toDto(Transaction t) {
        return new TransactionResponseDto(
                t.getId(),
                t.getSmartCard().getId(),
                t.getSmartCard().getCardNumber(),
                t.getTransactionType(),
                t.getAmount(),
                t.getBalanceBefore(),
                t.getBalanceAfter(),
                t.getStation()  != null ? t.getStation().getStationCode() : null,
                t.getOperator() != null ? t.getOperator().getUsername()   : null,
                t.getReferenceNumber(),
                t.getTransactionTime(),
                t.getRemarks()
        );
    }
}
