package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.shiftlog.ShiftLog;
import com.cmrl.smartcard.domain.shiftlog.ShiftStatus;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.shift.EosReportResponse;
import com.cmrl.smartcard.dto.shift.ShiftCloseRequest;
import com.cmrl.smartcard.dto.shift.ShiftCloseResponse;
import com.cmrl.smartcard.dto.shift.ShiftSummaryResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ShiftLogRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.ShiftService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service implementation for managing TOM operators duty shifts and End Of Shift processes.
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class ShiftServiceImpl implements ShiftService {

    private final ShiftLogRepository shiftLogRepository;
    private final OperatorRepository operatorRepository;
    private final PaymentRepository paymentRepository;
    private final TransactionRepository transactionRepository;

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public ShiftSummaryResponse getCurrentShift(String operatorUsername) {
        log.debug("Fetching current active shift basic info for operator: {}", operatorUsername);
        ShiftLog shift = getActiveShift(operatorUsername);
        return mapToSummary(shift, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public ShiftSummaryResponse getShiftSummary(String operatorUsername) {
        log.debug("Calculating complete shift summary and totals for operator: {}", operatorUsername);
        ShiftLog shift = getActiveShift(operatorUsername);
        UUID opId = shift.getOperator().getId();
        LocalDateTime start = shift.getShiftStart();
        LocalDateTime end = LocalDateTime.now();

        // Calculate counts
        int cardsIssued = (int) transactionRepository
                .countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
                        opId, TransactionType.CARD_ISSUANCE, TransactionStatus.SUCCESS, start, end);
        
        int recharges = (int) transactionRepository
                .countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
                        opId, TransactionType.RECHARGE, TransactionStatus.SUCCESS, start, end);
        
        int blocks = (int) transactionRepository
                .countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
                        opId, TransactionType.CARD_BLOCK, TransactionStatus.SUCCESS, start, end);
        
        int replacements = (int) transactionRepository
                .countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
                        opId, TransactionType.CARD_REPLACEMENT, TransactionStatus.SUCCESS, start, end);
        
        int balanceSyncs = (int) transactionRepository
                .countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
                        opId, TransactionType.BALANCE_INQUIRY, TransactionStatus.SUCCESS, start, end);

        int totalTxn = (int) transactionRepository
                .countByOperatorIdAndTransactionStatusAndTransactionTimeBetween(opId, TransactionStatus.SUCCESS, start, end);

        // Calculate collections
        BigDecimal totalCash = paymentRepository.sumByOperatorAndMode(opId, PaymentMode.CASH, start, end);
        BigDecimal totalUpi = paymentRepository.sumByOperatorAndMode(opId, PaymentMode.UPI, start, end);
        BigDecimal totalCard = paymentRepository.sumByOperatorAndMode(opId, PaymentMode.DEBIT_CARD, start, end)
                .add(paymentRepository.sumByOperatorAndMode(opId, PaymentMode.CREDIT_CARD, start, end));
        
        BigDecimal grandTotal = totalCash.add(totalUpi).add(totalCard);
        BigDecimal expectedCash = shift.getOpeningCash().add(totalCash);

        return new ShiftSummaryResponse(
                shift.getId(),
                shift.getOperator().getFullName(),
                shift.getOperator().getEmployeeId(),
                shift.getStation().getStationName(),
                shift.getStation().getStationCode(),
                shift.getShiftStart(),
                shift.getShiftType().name(),
                cardsIssued, recharges, blocks, replacements, balanceSyncs, totalTxn,
                totalCash, totalUpi, totalCard, grandTotal, expectedCash
        );
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public ShiftCloseResponse closeShift(ShiftCloseRequest request, String operatorUsername) {
        log.info("Closing active shift for operator: {}", operatorUsername);
        ShiftLog shift = getActiveShift(operatorUsername);
        ShiftSummaryResponse summary = getShiftSummary(operatorUsername);

        BigDecimal actual = request.actualCash();
        BigDecimal expected = summary.expectedCash();
        BigDecimal difference = actual.subtract(expected);

        if (difference.compareTo(BigDecimal.ZERO) != 0 && (request.remarks() == null || request.remarks().trim().isEmpty())) {
            throw new BusinessException("REMARKS_REQUIRED", "Reconciliation remarks are required when there is a cash difference.");
        }

        LocalDateTime now = LocalDateTime.now();
        shift.setShiftEnd(now);
        shift.setShiftStatus(ShiftStatus.CLOSED);
        shift.setClosingCash(actual);
        shift.setTotalCashCollected(summary.totalCash());
        shift.setTotalDigitalCollected(summary.totalUpi().add(summary.totalCard()));
        
        shift.setCardsIssued(summary.cardsIssued());
        shift.setRechargesDone(summary.recharges());
        shift.setBlocksDone(summary.blocks());
        shift.setReplacementsDone(summary.replacements());
        shift.setBalanceSyncsDone(summary.balanceSyncs());
        shift.setTotalTransactions(summary.totalTransactions());

        shift.setTotalUpiCollected(summary.totalUpi());
        shift.setTotalCardCollected(summary.totalCard());
        shift.setGrandTotalCollected(summary.grandTotal());
        shift.setExpectedCash(expected);
        shift.setActualCash(actual);
        shift.setCashDifference(difference);
        shift.setReconciliationRemarks(request.remarks());
        shift.setReportGeneratedAt(now);
        shift.setClosedBy(shift.getOperator());

        ShiftLog saved = shiftLogRepository.save(shift);
        log.info("Shift closed successfully: {}, difference: ₹{}", saved.getId(), difference);

        return new ShiftCloseResponse(
                saved.getId(),
                saved.getOperator().getFullName(),
                saved.getStation().getStationName(),
                saved.getShiftStart(),
                saved.getShiftEnd(),
                saved.getCardsIssued(),
                saved.getRechargesDone(),
                saved.getBlocksDone(),
                saved.getReplacementsDone(),
                saved.getBalanceSyncsDone(),
                saved.getTotalTransactions(),
                saved.getTotalCashCollected(),
                saved.getTotalUpiCollected(),
                saved.getTotalCardCollected(),
                saved.getGrandTotalCollected(),
                saved.getExpectedCash(),
                saved.getActualCash(),
                saved.getCashDifference(),
                saved.getReconciliationRemarks(),
                saved.getReportGeneratedAt()
        );
    }

    /**
     * {@inheritDoc}
     */
    @Override
    @Transactional(readOnly = true)
    public EosReportResponse getEosReport(UUID shiftId, String operatorUsername) {
        log.debug("Generating EOS report for shift: {} requested by: {}", shiftId, operatorUsername);
        ShiftLog shift = shiftLogRepository.findById(shiftId)
                .orElseThrow(() -> new ResourceNotFoundException("ShiftLog", "id", shiftId.toString()));

        if (!shift.getOperator().getUsername().equals(operatorUsername)) {
            throw new BusinessException("ACCESS_DENIED", "You are not authorized to view this shift report.");
        }

        return new EosReportResponse(
                shift.getId(),
                shift.getId(),
                shift.getOperator().getFullName(),
                shift.getOperator().getEmployeeId(),
                shift.getStation().getStationName(),
                shift.getStation().getStationCode(),
                shift.getShiftStart(),
                shift.getShiftEnd(),
                shift.getShiftType().name(),
                shift.getShiftStatus().name(),
                shift.getCardsIssued(),
                shift.getRechargesDone(),
                shift.getBlocksDone(),
                shift.getReplacementsDone(),
                shift.getBalanceSyncsDone(),
                shift.getTotalTransactions(),
                shift.getTotalCashCollected(),
                shift.getTotalUpiCollected(),
                shift.getTotalCardCollected(),
                shift.getGrandTotalCollected(),
                shift.getExpectedCash(),
                shift.getActualCash(),
                shift.getCashDifference(),
                shift.getReconciliationRemarks(),
                shift.getReportGeneratedAt()
        );
    }

    private ShiftLog getActiveShift(String username) {
        Operator operator = operatorRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Operator", "username", username));

        return shiftLogRepository.findByOperatorIdAndShiftStatus(operator.getId(), ShiftStatus.OPEN)
                .orElseThrow(() -> new BusinessException("NO_ACTIVE_SHIFT", "No active shift found for this operator."));
    }

    private ShiftSummaryResponse mapToSummary(ShiftLog shift, BigDecimal cash, BigDecimal upi, BigDecimal card, BigDecimal grand) {
        return new ShiftSummaryResponse(
                shift.getId(),
                shift.getOperator().getFullName(),
                shift.getOperator().getEmployeeId(),
                shift.getStation().getStationName(),
                shift.getStation().getStationCode(),
                shift.getShiftStart(),
                shift.getShiftType().name(),
                0, 0, 0, 0, 0, 0,
                cash, upi, card, grand,
                shift.getOpeningCash()
        );
    }
}
