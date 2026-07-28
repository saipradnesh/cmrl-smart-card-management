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
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.replacement.CardReplacementRequest;
import com.cmrl.smartcard.dto.replacement.CardReplacementResponse;
import com.cmrl.smartcard.dto.replacement.ReplacementHistoryItem;
import com.cmrl.smartcard.dto.replacement.ReplacementReason;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.DuplicateResourceException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.CardReplacementService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

/**
 * CMRL card replacement workflow — updated to match actual business rules.
 *
 * <h3>Workflow (single {@code @Transactional} boundary):</h3>
 * <ol>
 *   <li>Load old card — 404 if not found.</li>
 *   <li>Validate old card is <strong>BLOCKED</strong>.
 *       ACTIVE / EXPIRED / LOST / DAMAGED cards are rejected.</li>
 *   <li>Validate new card number uniqueness — 409 if already used.</li>
 *   <li>Resolve operator and assigned station (required for Payment + Receipt).</li>
 *   <li>Record the forfeited balance of the old card for audit.</li>
 *   <li>Create the new SmartCard:
 *       <ul>
 *         <li>Copies: card type, customer, holder name, mobile, email from old card.</li>
 *         <li>Initial balance = ₹100 (equal to replacement fee).</li>
 *         <li>Status = ACTIVE, fresh 5-year expiry.</li>
 *         <li>Trip count = 0.</li>
 *       </ul>
 *   </li>
 *   <li>Old card: balance stays as-is (forfeited), status remains BLOCKED.</li>
 *   <li>Persist {@code CARD_REPLACEMENT} Transaction on the new card (amount = ₹100 fee).</li>
 *   <li>Persist {@code Payment} record for ₹100 cash fee collected.</li>
 *   <li>Persist {@code Receipt} — shows old card, new card, fee, initial balance.</li>
 *   <li>Return composite {@link CardReplacementResponse}.</li>
 * </ol>
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class CardReplacementServiceImpl implements CardReplacementService {

    /** Fixed replacement fee charged to the customer — ₹100. */
    private static final BigDecimal REPLACEMENT_FEE      = new BigDecimal("100.00");

    /** Initial balance loaded on the new replacement card — ₹100 (equals fee). */
    private static final BigDecimal INITIAL_NEW_BALANCE  = new BigDecimal("100.00");

    private static final int    CARD_VALIDITY_YEARS = 5;
    private static final String CARD_PREFIX         = "NWCR";

    private final SmartCardRepository   smartCardRepository;
    private final TransactionRepository transactionRepository;
    private final PaymentRepository     paymentRepository;
    private final ReceiptRepository     receiptRepository;
    private final OperatorRepository    operatorRepository;

    private static final AtomicLong SEQUENCE = new AtomicLong(0);

    // ── readNewCard ───────────────────────────────────────────

    @Override
    public CardReadResponse readNewCard() {
        String newCardNumber = generateNewCardNumber();
        log.info("New-card read simulation for replacement — generated: {}", newCardNumber);
        return new CardReadResponse(
                newCardNumber,
                LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        );
    }

    // ── replaceCard ───────────────────────────────────────────

    @Override
    public CardReplacementResponse replaceCard(CardReplacementRequest request,
                                               String operatorUsername) {
        log.info("Card replacement request — old: {}, new: {}, reason: {}, operator: {}",
                 request.oldCardNumber(), request.newCardNumber(),
                 request.reason(), operatorUsername);

        // ── 1. Load old card ──────────────────────────────────
        SmartCard oldCard = smartCardRepository.findByCardNumber(request.oldCardNumber())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", request.oldCardNumber()));

        // ── 2. Validate status: must be BLOCKED ───────────────
        validateOldCardEligible(oldCard);

        // ── 3. Validate new card number uniqueness ────────────
        if (smartCardRepository.existsByCardNumber(request.newCardNumber())) {
            throw new DuplicateResourceException(
                    "SmartCard", "cardNumber", request.newCardNumber());
        }

        // ── 4. Resolve operator + station ────────────────────
        Operator operator = operatorRepository.findByUsername(operatorUsername)
                .orElseThrow(() -> new BusinessException("OPERATOR_NOT_FOUND",
                        "Operator not found: " + operatorUsername));

        Station station = operator.getAssignedStation();
        if (station == null) {
            throw new BusinessException("STATION_NOT_ASSIGNED",
                    "Operator has no assigned station. Cannot process replacement.");
        }

        // ── 5. Capture forfeited balance for audit ────────────
        BigDecimal forfeitedBalance = oldCard.getBalance();

        // ── 6. Create new SmartCard ───────────────────────────
        LocalDate today      = LocalDate.now();
        LocalDate expiryDate = today.plusYears(CARD_VALIDITY_YEARS);

        SmartCard newCard = new SmartCard();
        newCard.setCardNumber(request.newCardNumber());
        newCard.setCustomer(oldCard.getCustomer());
        newCard.setHolderName(oldCard.getHolderName());
        newCard.setBalance(INITIAL_NEW_BALANCE);         // ₹100 initial balance
        newCard.setStatus(CardStatus.ACTIVE);
        newCard.setCardType(oldCard.getCardType());
        newCard.setIssueDate(today);
        newCard.setExpiryDate(expiryDate);
        newCard.setMobileNumber(oldCard.getMobileNumber());
        newCard.setEmail(oldCard.getEmail());
        newCard.setTripCount(0L);
        newCard.setTotalRecharged(BigDecimal.ZERO);      // fresh start — no historical recharge

        SmartCard savedNewCard = smartCardRepository.save(newCard);

        // ── 7. Old card: keep BLOCKED, balance unchanged (forfeited) ──
        // No write needed — old card status already BLOCKED, balance stays as-is.
        // Log for audit clarity.
        log.info("Old card [{}] remains BLOCKED. Forfeited balance: ₹{}",
                 oldCard.getCardNumber(), forfeitedBalance);

        // ── 8. Persist CARD_REPLACEMENT Transaction on new card ──
        String txnRef = generateTransactionReference();
        Transaction txn = new Transaction();
        txn.setSmartCard(savedNewCard);
        txn.setOperator(operator);
        txn.setStation(station);
        txn.setTransactionType(TransactionType.CARD_REPLACEMENT);
        txn.setAmount(REPLACEMENT_FEE);
        txn.setBalanceBefore(BigDecimal.ZERO);
        txn.setBalanceAfter(INITIAL_NEW_BALANCE);
        txn.setReferenceNumber(txnRef);
        txn.setTransactionTime(LocalDateTime.now());
        txn.setTransactionStatus(TransactionStatus.SUCCESS);
        txn.setRemarks(buildRemarks(request, forfeitedBalance));

        Transaction savedTxn = transactionRepository.save(txn);

        // ── 9. Persist Payment record — ₹100 cash fee ─────────
        String payRef = generatePaymentReference();
        Payment payment = new Payment();
        payment.setSmartCard(savedNewCard);
        payment.setOperator(operator);
        payment.setStation(station);
        payment.setAmount(REPLACEMENT_FEE);
        payment.setPaymentMode(PaymentMode.CASH);        // default to CASH — can be extended
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setPaymentTime(LocalDateTime.now());
        payment.setPaymentReference(payRef);
        payment.setRemarks("Replacement fee for card: " + oldCard.getCardNumber());
        paymentRepository.save(payment);

        // ── 10. Persist Receipt ────────────────────────────────
        String receiptNumber = generateReceiptNumber();
        Receipt receipt = new Receipt();
        receipt.setTransaction(savedTxn);
        receipt.setOperator(operator);
        receipt.setStation(station);
        receipt.setReceiptNumber(receiptNumber);
        receipt.setReceiptType(ReceiptType.CARD_REPLACEMENT);
        receipt.setIssuedAt(LocalDateTime.now());
        receipt.setCardNumber(savedNewCard.getCardNumber());
        receipt.setHolderName(savedNewCard.getHolderName());
        receipt.setTransactionAmount(REPLACEMENT_FEE);
        receipt.setBalanceBefore(BigDecimal.ZERO);
        receipt.setBalanceAfter(INITIAL_NEW_BALANCE);
        receipt.setStationName(station.getStationName());
        receipt.setOperatorName(operator.getFullName());
        receipt.setPrintStatus(PrintStatus.NOT_PRINTED);
        receipt.setReprintCount(0);
        receiptRepository.save(receipt);

        log.info("Card replacement complete — old: {} (BLOCKED, ₹{} forfeited) → new: {} " +
                 "(ACTIVE, ₹{} initial), fee: ₹{}, receipt: {}",
                 oldCard.getCardNumber(), forfeitedBalance, savedNewCard.getCardNumber(),
                 INITIAL_NEW_BALANCE, REPLACEMENT_FEE, receiptNumber);

        // ── 11. Build response ────────────────────────────────
        return new CardReplacementResponse(
                new CardReplacementResponse.OldCardInfo(
                        oldCard.getId(),
                        oldCard.getCardNumber(),
                        oldCard.getCardType(),
                        oldCard.getStatus(),              // remains BLOCKED
                        forfeitedBalance,
                        oldCard.getIssueDate(),
                        oldCard.getExpiryDate()
                ),
                new CardReplacementResponse.NewCardInfo(
                        savedNewCard.getId(),
                        savedNewCard.getCardNumber(),
                        savedNewCard.getCardType(),
                        savedNewCard.getStatus(),          // ACTIVE
                        savedNewCard.getBalance(),         // ₹100
                        savedNewCard.getIssueDate(),
                        savedNewCard.getExpiryDate()
                ),
                oldCard.getCustomer() != null ? oldCard.getCustomer().getId() : null,
                savedNewCard.getHolderName(),
                savedNewCard.getMobileNumber(),
                request.reason(),
                request.remarks(),
                REPLACEMENT_FEE,
                forfeitedBalance,
                savedTxn.getId(),
                savedTxn.getReferenceNumber(),
                savedTxn.getTransactionTime(),
                receiptNumber,
                operator.getFullName(),
                station.getStationName()
        );
    }

    // ── getReplacementHistory ─────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ReplacementHistoryItem> getReplacementHistory(
            String cardNumber, Pageable pageable) {

        SmartCard card = smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));

        Page<Transaction> page = transactionRepository
                .findBySmartCardIdAndTransactionType(
                        card.getId(), TransactionType.CARD_REPLACEMENT, pageable);

        Page<ReplacementHistoryItem> mapped = page.map(txn -> {
            Receipt rct    = txn.getReceipt();
            String  rctNum = rct  != null ? rct.getReceiptNumber()               : null;
            String  stName = txn.getStation()  != null ? txn.getStation().getStationName()  : "N/A";
            String  opName = txn.getOperator() != null ? txn.getOperator().getFullName()    : "System";

            String        oldNum   = extractOldCardFromRemarks(txn.getRemarks());
            BigDecimal    forfeited = extractForfeitedFromRemarks(txn.getRemarks());
            ReplacementReason reason = extractReasonFromRemarks(txn.getRemarks());

            return new ReplacementHistoryItem(
                    txn.getId(),
                    txn.getReferenceNumber(),
                    oldNum,
                    card.getCardNumber(),
                    REPLACEMENT_FEE,
                    forfeited,
                    reason,
                    txn.getRemarks(),
                    txn.getTransactionStatus(),
                    txn.getTransactionTime(),
                    opName,
                    stName,
                    rctNum
            );
        });

        return PagedResponse.from(mapped);
    }

    // ── Validation ────────────────────────────────────────────

    private void validateOldCardEligible(SmartCard card) {
        if (card.getStatus() != CardStatus.BLOCKED) {
            String guidance = switch (card.getStatus()) {
                case ACTIVE   -> "Block the card first before requesting replacement.";
                case EXPIRED  -> "Expired cards cannot be replaced. Issue a new card instead.";
                case LOST     -> "Lost cards cannot be replaced.";
                case DAMAGED  -> "Damaged cards cannot be replaced through this workflow.";
                case INACTIVE -> "Inactive cards cannot be replaced.";
                default       -> "Card is not eligible for replacement.";
            };
            throw new BusinessException("OLD_CARD_NOT_BLOCKED",
                    String.format("Card [%s] is not eligible for replacement — status: %s. %s",
                                  card.getCardNumber(), card.getStatus(), guidance));
        }
    }

    // ── Remark helpers (encode audit trail in remarks field) ──

    private String buildRemarks(CardReplacementRequest req, BigDecimal forfeited) {
        String base = "Card replacement — reason: " + req.reason().name()
                    + " | old_card: " + req.oldCardNumber()
                    + " | forfeited: " + forfeited.toPlainString()
                    + " | fee: " + REPLACEMENT_FEE.toPlainString();
        if (req.remarks() != null && !req.remarks().isBlank()) {
            base += " | note: " + req.remarks().trim();
        }
        return base;
    }

    private String extractOldCardFromRemarks(String remarks) {
        if (remarks == null) return "N/A";
        int idx = remarks.indexOf("old_card: ");
        if (idx < 0) return "N/A";
        String rest = remarks.substring(idx + "old_card: ".length());
        int end = rest.indexOf(" |");
        return end > 0 ? rest.substring(0, end) : rest;
    }

    private BigDecimal extractForfeitedFromRemarks(String remarks) {
        if (remarks == null) return BigDecimal.ZERO;
        int idx = remarks.indexOf("forfeited: ");
        if (idx < 0) return BigDecimal.ZERO;
        String rest = remarks.substring(idx + "forfeited: ".length());
        int end = rest.indexOf(" |");
        String raw = end > 0 ? rest.substring(0, end) : rest.trim();
        try { return new BigDecimal(raw); } catch (NumberFormatException e) { return BigDecimal.ZERO; }
    }

    private ReplacementReason extractReasonFromRemarks(String remarks) {
        if (remarks == null) return ReplacementReason.OTHER;
        for (ReplacementReason r : ReplacementReason.values()) {
            if (remarks.contains("reason: " + r.name())) return r;
        }
        return ReplacementReason.OTHER;
    }

    // ── Generators ────────────────────────────────────────────

    private String generateNewCardNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long seq    = (SEQUENCE.incrementAndGet() % 1_000_000L);
        String candidate = String.format("%s%s%06d", CARD_PREFIX, date, seq);
        while (smartCardRepository.existsByCardNumber(candidate)) {
            seq = (SEQUENCE.incrementAndGet() % 1_000_000L);
            candidate = String.format("%s%s%06d", CARD_PREFIX, date, seq);
        }
        return candidate;
    }

    private String generateTransactionReference() {
        return "RPL" + System.currentTimeMillis()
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
}
