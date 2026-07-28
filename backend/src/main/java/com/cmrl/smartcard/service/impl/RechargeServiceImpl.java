package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.payment.Payment;
import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.payment.PaymentStatus;
import com.cmrl.smartcard.domain.receipt.PrintStatus;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.receipt.ReceiptType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.recharge.RechargeHistoryItem;
import com.cmrl.smartcard.dto.recharge.RechargeReceiptResponse;
import com.cmrl.smartcard.dto.recharge.RechargeRequest;
import com.cmrl.smartcard.dto.recharge.RechargeResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.RechargeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Atomic recharge workflow implementation.
 *
 * <h3>Recharge flow:</h3>
 * <ol>
 *   <li>Load card by card number — 404 if not found.</li>
 *   <li>Validate card status: only ACTIVE cards may be recharged.</li>
 *   <li>Validate card is not expired.</li>
 *   <li>Validate cash-specific rules (tenderedAmount >= amount).</li>
 *   <li>Compute new balance = current balance + amount.</li>
 *   <li>Update SmartCard balance and totalRecharged atomically.</li>
 *   <li>Persist RECHARGE Transaction.</li>
 *   <li>Persist Payment record.</li>
 *   <li>Persist Receipt.</li>
 *   <li>Return composite RechargeResponse.</li>
 * </ol>
 *
 * <p>Steps 6-9 execute inside a single {@code @Transactional} boundary —
 * any failure rolls back all writes.</p>
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class RechargeServiceImpl implements RechargeService {

    private static final BigDecimal MIN_BALANCE_LIMIT = new BigDecimal("0.00");
    private static final BigDecimal MAX_BALANCE_LIMIT = new BigDecimal("10000.00");

    private final SmartCardRepository   smartCardRepository;
    private final TransactionRepository transactionRepository;
    private final PaymentRepository     paymentRepository;
    private final ReceiptRepository     receiptRepository;
    private final OperatorRepository    operatorRepository;

    // ── recharge ─────────────────────────────────────────────

    @Override
    public RechargeResponse recharge(RechargeRequest request, String operatorUsername) {
        log.info("Recharge request — card: {}, amount: ₹{}, mode: {}, operator: {}",
                 request.cardNumber(), request.amount(), request.paymentMode(), operatorUsername);

        // ── 1. Load card ──────────────────────────────────────
        SmartCard card = smartCardRepository.findByCardNumber(request.cardNumber())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", request.cardNumber()));

        // ── 2. Validate card status ───────────────────────────
        validateCardForRecharge(card);

        // ── 3. Validate cash rules ────────────────────────────
        validateCashPayment(request);

        // ── 4. Validate max balance ceiling ──────────────────
        BigDecimal currentBalance = card.getBalance();
        BigDecimal newBalance     = currentBalance.add(request.amount());
        if (newBalance.compareTo(MAX_BALANCE_LIMIT) > 0) {
            throw new BusinessException("MAX_BALANCE_EXCEEDED",
                    String.format("Recharge of ₹%.2f would exceed the maximum card balance limit of ₹%.2f. " +
                                  "Current balance: ₹%.2f",
                                  request.amount(), MAX_BALANCE_LIMIT, currentBalance));
        }

        // ── 5. Resolve operator + station ────────────────────
        Operator operator = operatorRepository.findByUsername(operatorUsername).orElse(null);
        Station  station  = (operator != null) ? operator.getAssignedStation() : null;

        // ── 6. Update card balance ────────────────────────────
        card.setBalance(newBalance);
        card.setTotalRecharged(card.getTotalRecharged().add(request.amount()));
        SmartCard savedCard = smartCardRepository.save(card);

        // ── 7. Persist Transaction ────────────────────────────
        String txnRef = generateTransactionReference();
        Transaction txn = buildTransaction(savedCard, operator, station, request,
                                           currentBalance, newBalance, txnRef);
        Transaction savedTxn = transactionRepository.save(txn);

        // ── 8. Persist Payment ────────────────────────────────
        Payment payment = buildPayment(savedCard, operator, station, request,
                                       generatePaymentReference());
        paymentRepository.save(payment);

        // ── 9. Persist Receipt ────────────────────────────────
        String  receiptNumber = generateReceiptNumber();
        Receipt receipt       = buildReceipt(savedTxn, operator, station,
                                             receiptNumber, savedCard, request,
                                             currentBalance, newBalance);
        Receipt savedReceipt  = receiptRepository.save(receipt);

        log.info("Recharge complete — card: {}, txnRef: {}, receipt: {}, newBalance: ₹{}",
                 card.getCardNumber(), txnRef, receiptNumber, newBalance);

        // ── 10. Build response ────────────────────────────────
        BigDecimal change = calculateChange(request);

        return new RechargeResponse(
                savedCard.getId(),
                savedCard.getCardNumber(),
                savedCard.getCardType(),
                savedCard.getHolderName(),
                savedCard.getMobileNumber(),
                request.amount(),
                currentBalance,
                newBalance,
                request.paymentMode(),
                request.tenderedAmount(),
                change,
                savedTxn.getId(),
                savedTxn.getReferenceNumber(),
                savedTxn.getTransactionTime(),
                savedReceipt.getId(),
                receiptNumber,
                station != null ? station.getStationName() : "N/A",
                operator != null ? operator.getFullName()  : "System"
        );
    }

    // ── getHistory ────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<RechargeHistoryItem> getHistory(String cardNumber, Pageable pageable) {
        SmartCard card = smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));

        Page<Transaction> page = transactionRepository
                .findBySmartCardIdAndTransactionType(
                        card.getId(), TransactionType.RECHARGE, pageable);

        Page<RechargeHistoryItem> mapped = page.map(txn -> {
            Receipt receipt = txn.getReceipt();
            String  rctNum  = receipt != null ? receipt.getReceiptNumber() : null;
            String  station = txn.getStation() != null ? txn.getStation().getStationName() : "N/A";
            String  opName  = txn.getOperator() != null ? txn.getOperator().getFullName()  : "System";

            // Derive payment mode from corresponding payment record (best-effort)
            PaymentMode mode = paymentRepository
                    .findBySmartCardId(card.getId(), Pageable.unpaged())
                    .getContent()
                    .stream()
                    .filter(p -> p.getPaymentTime().equals(txn.getTransactionTime()))
                    .findFirst()
                    .map(Payment::getPaymentMode)
                    .orElse(PaymentMode.CASH);

            return new RechargeHistoryItem(
                    txn.getId(),
                    txn.getReferenceNumber(),
                    txn.getAmount(),
                    txn.getBalanceBefore(),
                    txn.getBalanceAfter(),
                    mode,
                    txn.getTransactionStatus(),
                    txn.getTransactionTime(),
                    station,
                    opName,
                    rctNum
            );
        });

        return PagedResponse.from(mapped);
    }

    // ── getReceipt ────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public RechargeReceiptResponse getReceipt(String receiptNumber) {
        Receipt receipt = receiptRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Receipt", "receiptNumber", receiptNumber));

        Transaction txn = receipt.getTransaction();

        // Derive payment mode from the linked payment record
        PaymentMode mode = paymentRepository
                .findBySmartCardId(txn.getSmartCard().getId(), Pageable.unpaged())
                .getContent()
                .stream()
                .findFirst()
                .map(Payment::getPaymentMode)
                .orElse(PaymentMode.CASH);

        return new RechargeReceiptResponse(
                receipt.getId(),
                receipt.getReceiptNumber(),
                receipt.getPrintStatus(),
                receipt.getReprintCount(),
                receipt.getIssuedAt(),
                receipt.getCardNumber(),
                receipt.getHolderName(),
                receipt.getTransactionAmount(),
                receipt.getBalanceBefore(),
                receipt.getBalanceAfter(),
                mode,
                txn.getReferenceNumber(),
                receipt.getStationName(),
                receipt.getOperatorName()
        );
    }

    // ── Validation helpers ────────────────────────────────────

    private void validateCardForRecharge(SmartCard card) {
        if (card.getStatus() != CardStatus.ACTIVE) {
            throw new BusinessException("CARD_NOT_ACTIVE",
                    String.format("Card [%s] cannot be recharged — current status: %s. " +
                                  "Only ACTIVE cards can be recharged.",
                                  card.getCardNumber(), card.getStatus()));
        }
        if (card.getExpiryDate().isBefore(LocalDate.now())) {
            throw new BusinessException("CARD_EXPIRED",
                    String.format("Card [%s] expired on %s.",
                                  card.getCardNumber(), card.getExpiryDate()));
        }
    }

    private void validateCashPayment(RechargeRequest request) {
        if (request.paymentMode() == PaymentMode.CASH) {
            if (request.tenderedAmount() == null) {
                throw new BusinessException("TENDERED_AMOUNT_REQUIRED",
                        "Tendered amount is required for cash payments.");
            }
            if (request.tenderedAmount().compareTo(request.amount()) < 0) {
                throw new BusinessException("INSUFFICIENT_TENDERED_AMOUNT",
                        String.format("Tendered amount ₹%.2f is less than recharge amount ₹%.2f.",
                                      request.tenderedAmount(), request.amount()));
            }
        }
    }

    // ── Entity builders ───────────────────────────────────────

    private Transaction buildTransaction(SmartCard card, Operator operator, Station station,
                                         RechargeRequest req, BigDecimal before,
                                         BigDecimal after, String ref) {
        Transaction txn = new Transaction();
        txn.setSmartCard(card);
        txn.setOperator(operator);
        txn.setStation(station);
        txn.setTransactionType(TransactionType.RECHARGE);
        txn.setAmount(req.amount());
        txn.setBalanceBefore(before);
        txn.setBalanceAfter(after);
        txn.setReferenceNumber(ref);
        txn.setTransactionTime(LocalDateTime.now());
        txn.setTransactionStatus(TransactionStatus.SUCCESS);
        txn.setRemarks(req.remarks() != null ? req.remarks()
                : "Recharge via " + req.paymentMode().name());
        return txn;
    }

    private Payment buildPayment(SmartCard card, Operator operator, Station station,
                                 RechargeRequest req, String payRef) {
        // Payment requires non-null operator and station — use system fallback when absent
        if (operator == null) {
            throw new BusinessException("OPERATOR_NOT_FOUND",
                    "Cannot process payment: authenticated operator not found in the system.");
        }
        if (station == null) {
            throw new BusinessException("STATION_NOT_ASSIGNED",
                    "Cannot process payment: operator has no assigned station. " +
                    "Please contact your supervisor.");
        }

        Payment payment = new Payment();
        payment.setSmartCard(card);
        payment.setOperator(operator);
        payment.setStation(station);
        payment.setAmount(req.amount());
        payment.setPaymentMode(req.paymentMode());
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setPaymentTime(LocalDateTime.now());
        payment.setPaymentReference(payRef);
        payment.setGatewayTransactionId(req.gatewayTransactionId());
        if (req.paymentMode() == PaymentMode.CASH && req.tenderedAmount() != null) {
            payment.setTenderedAmount(req.tenderedAmount());
            payment.setChangeAmount(calculateChange(req));
        }
        payment.setRemarks(req.remarks());
        return payment;
    }

    private Receipt buildReceipt(Transaction txn, Operator operator, Station station,
                                  String receiptNumber, SmartCard card,
                                  RechargeRequest req, BigDecimal before, BigDecimal after) {
        // Receipt also requires operator + station; re-use Payment validation result
        if (operator == null || station == null) {
            // Already threw in buildPayment — this path is unreachable, but safety guard
            throw new BusinessException("CONTEXT_MISSING", "Operator or station not available.");
        }
        Receipt receipt = new Receipt();
        receipt.setTransaction(txn);
        receipt.setOperator(operator);
        receipt.setStation(station);
        receipt.setReceiptNumber(receiptNumber);
        receipt.setReceiptType(ReceiptType.RECHARGE);
        receipt.setIssuedAt(LocalDateTime.now());
        receipt.setCardNumber(card.getCardNumber());
        receipt.setHolderName(card.getHolderName());
        receipt.setTransactionAmount(req.amount());
        receipt.setBalanceBefore(before);
        receipt.setBalanceAfter(after);
        receipt.setStationName(station.getStationName());
        receipt.setOperatorName(operator.getFullName());
        receipt.setPrintStatus(PrintStatus.NOT_PRINTED);
        receipt.setReprintCount(0);
        return receipt;
    }

    // ── Generator helpers ─────────────────────────────────────

    private String generateTransactionReference() {
        return "RCH" + System.currentTimeMillis()
               + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
    }

    private String generatePaymentReference() {
        return "PAY" + System.currentTimeMillis()
               + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
    }

    private String generateReceiptNumber() {
        return "RCP-" + LocalDate.now().getYear()
               + "-" + String.format("%08d", System.currentTimeMillis() % 100_000_000L);
    }

    private BigDecimal calculateChange(RechargeRequest req) {
        if (req.paymentMode() == PaymentMode.CASH && req.tenderedAmount() != null) {
            return req.tenderedAmount().subtract(req.amount());
        }
        return BigDecimal.ZERO;
    }
}
