package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.receipt.PrintStatus;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.receipt.ReceiptType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.card.CardDetailResponse;
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.card.IssueCardRequest;
import com.cmrl.smartcard.dto.card.IssueCardResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.DuplicateResourceException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.CustomerRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.CardIssuanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Full implementation of the CMRL card-issuance workflow.
 *
 * <h3>Issuance flow:</h3>
 * <ol>
 *   <li>Validate card reference number uniqueness.</li>
 *   <li>Check for duplicate customer (mobile / OVD number).</li>
 *   <li>Create and persist {@link Customer}.</li>
 *   <li>Create and persist {@link SmartCard} linked to the customer.</li>
 *   <li>Create and persist a {@link Transaction} of type CARD_ISSUANCE.</li>
 *   <li>Create and persist a {@link Receipt} as an issuance record.</li>
 *   <li>Return a composite {@link IssueCardResponse}.</li>
 * </ol>
 *
 * <p>All four writes happen in a single Spring-managed transaction — any failure
 * causes a full rollback.</p>
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class CardIssuanceServiceImpl implements CardIssuanceService {

    private static final BigDecimal ISSUANCE_FEE        = new BigDecimal("50.00");
    private static final int        CARD_VALIDITY_YEARS = 5;
    private static final String     CARD_PREFIX         = "CMRL";

    private final SmartCardRepository  smartCardRepository;
    private final CustomerRepository   customerRepository;
    private final TransactionRepository transactionRepository;
    private final ReceiptRepository    receiptRepository;
    private final OperatorRepository   operatorRepository;

    // Thread-safe counter for unique card numbers within the same second
    private static final AtomicLong SEQUENCE = new AtomicLong(0);

    // ── readCard ─────────────────────────────────────────────

    @Override
    @Transactional(readOnly = false)
    public CardReadResponse readCard() {
        String cardRefNumber = generateCardNumber();
        log.info("Card read simulation — generated reference: {}", cardRefNumber);
        return new CardReadResponse(
                cardRefNumber,
                LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        );
    }

    // ── issueCard ─────────────────────────────────────────────

    @Override
    public IssueCardResponse issueCard(IssueCardRequest request, String operatorUsername) {
        log.info("Issuing card [{}] for customer [{}] by operator [{}]",
                 request.cardReferenceNumber(), request.mobileNumber(), operatorUsername);

        // ── 1. Guard: card number must be unique ──────────────
        if (smartCardRepository.existsByCardNumber(request.cardReferenceNumber())) {
            throw new DuplicateResourceException(
                    "SmartCard", "cardNumber", request.cardReferenceNumber());
        }

        // ── 2. Guard: duplicate mobile / OVD ─────────────────
        if (customerRepository.existsByMobileNumber(request.mobileNumber())) {
            throw new BusinessException("DUPLICATE_MOBILE",
                    "A customer with mobile number " + request.mobileNumber() + " already exists.");
        }
        if (customerRepository.existsByIdNumber(request.ovdNumber())) {
            throw new BusinessException("DUPLICATE_OVD",
                    "A customer with OVD number " + request.ovdNumber() + " already exists.");
        }

        // ── 3. Create Customer ────────────────────────────────
        Customer customer = new Customer();
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setGender(request.gender());
        customer.setDateOfBirth(request.dateOfBirth());
        customer.setMobileNumber(request.mobileNumber());
        customer.setIdType(request.ovdType());
        customer.setIdNumber(request.ovdNumber());
        customer.setCustomerCategory(request.customerCategory());
        customer.setIsActive(Boolean.TRUE);
        customer.setKycVerified(Boolean.FALSE);

        Customer savedCustomer = customerRepository.save(customer);

        // ── 4. Create SmartCard ───────────────────────────────
        LocalDate today      = LocalDate.now();
        LocalDate expiryDate = today.plusYears(CARD_VALIDITY_YEARS);

        SmartCard card = new SmartCard();
        card.setCardNumber(request.cardReferenceNumber());
        card.setCustomer(savedCustomer);
        card.setHolderName(buildHolderName(request));
        card.setBalance(BigDecimal.ZERO);
        card.setStatus(CardStatus.ACTIVE);
        card.setCardType(request.cardType());
        card.setIssueDate(today);
        card.setExpiryDate(expiryDate);
        card.setMobileNumber(request.mobileNumber());
        card.setTripCount(0L);
        card.setTotalRecharged(BigDecimal.ZERO);

        SmartCard savedCard = smartCardRepository.save(card);

        // ── 5. Create CARD_ISSUANCE Transaction ───────────────
        var operator = operatorRepository.findByUsername(operatorUsername).orElse(null);

        String txnRef = generateTransactionReference();
        Transaction txn = new Transaction();
        txn.setSmartCard(savedCard);
        txn.setOperator(operator);
        txn.setStation(operator != null ? operator.getAssignedStation() : null);
        txn.setTransactionType(TransactionType.CARD_ISSUANCE);
        txn.setAmount(ISSUANCE_FEE);
        txn.setBalanceBefore(BigDecimal.ZERO);
        txn.setBalanceAfter(BigDecimal.ZERO);
        txn.setReferenceNumber(txnRef);
        txn.setTransactionTime(LocalDateTime.now());
        txn.setTransactionStatus(TransactionStatus.SUCCESS);
        txn.setRemarks("New card issued — " + request.cardType().name());

        Transaction savedTxn = transactionRepository.save(txn);

        // ── 6. Create Receipt ─────────────────────────────────
        String receiptNumber = generateReceiptNumber();
        Receipt receipt = new Receipt();
        receipt.setTransaction(savedTxn);
        receipt.setOperator(operator);
        receipt.setStation(operator != null ? operator.getAssignedStation() : null);
        receipt.setReceiptNumber(receiptNumber);
        receipt.setReceiptType(ReceiptType.CARD_ISSUANCE);
        receipt.setIssuedAt(LocalDateTime.now());
        receipt.setCardNumber(savedCard.getCardNumber());
        receipt.setHolderName(savedCard.getHolderName());
        receipt.setTransactionAmount(ISSUANCE_FEE);
        receipt.setBalanceBefore(BigDecimal.ZERO);
        receipt.setBalanceAfter(BigDecimal.ZERO);
        receipt.setStationName(operator != null && operator.getAssignedStation() != null
                ? operator.getAssignedStation().getStationName() : "N/A");
        receipt.setOperatorName(operator != null ? operator.getFullName() : "System");
        receipt.setPrintStatus(PrintStatus.NOT_PRINTED);
        receipt.setPrintedAt(null);
        receipt.setReprintCount(0);

        receiptRepository.save(receipt);

        log.info("Card issued successfully — card: {}, customer: {}, txnRef: {}",
                 savedCard.getCardNumber(), savedCustomer.getId(), txnRef);

        // ── 7. Build response ─────────────────────────────────
        return new IssueCardResponse(
                savedCard.getId(),
                savedCard.getCardNumber(),
                savedCard.getCardType(),
                savedCard.getStatus(),
                savedCard.getBalance(),
                savedCard.getIssueDate(),
                savedCard.getExpiryDate(),
                savedCustomer.getId(),
                savedCard.getHolderName(),
                savedCard.getMobileNumber(),
                savedCustomer.getCustomerCategory(),
                savedTxn.getId(),
                savedTxn.getReferenceNumber(),
                savedTxn.getTransactionTime(),
                receiptNumber
        );
    }

    // ── getCardByNumber ───────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public CardDetailResponse getCardByNumber(String cardNumber) {
        SmartCard card = smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));

        Customer customer = card.getCustomer();

        return new CardDetailResponse(
                card.getId(),
                card.getCardNumber(),
                card.getCardType(),
                card.getStatus(),
                card.getBalance(),
                card.getIssueDate(),
                card.getExpiryDate(),
                card.getTripCount(),
                card.getTotalRecharged(),
                customer != null ? customer.getId()                 : null,
                card.getHolderName(),
                card.getMobileNumber(),
                card.getEmail(),
                customer != null ? customer.getCustomerCategory()   : null,
                customer != null ? customer.getIdType()             : null,
                customer != null ? customer.getIdNumber()           : null,
                card.getCreatedAt(),
                card.getUpdatedAt()
        );
    }

    // ── Private helpers ───────────────────────────────────────

    private String buildHolderName(IssueCardRequest req) {
        String full = req.title().trim() + " " + req.firstName().trim();
        if (req.lastName() != null && !req.lastName().isBlank()) {
            full += " " + req.lastName().trim();
        }
        return full;
    }

    private String generateCardNumber() {
        // Format: CMRL + YYYYMMDD + 6-digit sequence
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long seq = (SEQUENCE.incrementAndGet() % 1_000_000L);
        String candidate = String.format("%s%s%06d", CARD_PREFIX, date, seq);
        // Re-generate if collides (extremely rare)
        while (smartCardRepository.existsByCardNumber(candidate)) {
            seq = (SEQUENCE.incrementAndGet() % 1_000_000L);
            candidate = String.format("%s%s%06d", CARD_PREFIX, date, seq);
        }
        return candidate;
    }

    private String generateTransactionReference() {
        return "TXN" + System.currentTimeMillis() + UUID.randomUUID().toString()
                           .replace("-", "").substring(0, 6).toUpperCase();
    }

    private String generateReceiptNumber() {
        return "RCP-" + LocalDate.now().getYear()
               + "-" + String.format("%08d", System.currentTimeMillis() % 100_000_000L);
    }
}
