package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.adjustment.Adjustment;
import com.cmrl.smartcard.domain.adjustment.AdjustmentStatus;
import com.cmrl.smartcard.domain.adjustment.AdjustmentType;
import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.analysis.AdjustmentRequest;
import com.cmrl.smartcard.dto.analysis.AdjustmentResponse;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.BalanceInfo;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.CardInfo;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.CustomerInfo;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.JourneyInfo;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.JourneyStatus;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse.TransactionItem;
import com.cmrl.smartcard.dto.analysis.CardTransactionListResponse;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.AdjustmentRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.CardAnalysisService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Implementation of the Card Analysis module.
 *
 * <h3>Design notes</h3>
 * <ul>
 *   <li>This is a demonstration system — there is no real AFC hardware.
 *       Journey information is <strong>simulated</strong> from transaction records:
 *       the last {@code TRIP_DEBIT} is treated as a completed journey.</li>
 *   <li>Chip balance == Host balance in a software-only system. The
 *       {@link BalanceInfo} surface area exists so that a real AFC
 *       hardware integration can populate them independently.</li>
 * </ul>
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class CardAnalysisServiceImpl implements CardAnalysisService {

    private static final int  RECENT_TX_LIMIT   = 10;
    private static final long JOURNEY_TIMEOUT_H = 4; // hours before an open journey becomes INCOMPLETE

    private final SmartCardRepository   smartCardRepository;
    private final TransactionRepository transactionRepository;
    private final AdjustmentRepository  adjustmentRepository;
    private final OperatorRepository    operatorRepository;

    // ── getAnalysis ───────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public CardAnalysisResponse getAnalysis(String cardNumber) {
        log.debug("Card analysis requested for: {}", cardNumber);

        SmartCard card = loadCard(cardNumber);

        CardInfo     cardInfo   = buildCardInfo(card);
        CustomerInfo custInfo   = buildCustomerInfo(card.getCustomer());
        BalanceInfo  balInfo    = buildBalanceInfo(card);
        JourneyInfo  journeyInfo = buildJourneyInfo(card);
        List<TransactionItem> recent = loadRecentTransactions(card.getId());

        return new CardAnalysisResponse(cardInfo, custInfo, balInfo, journeyInfo, recent);
    }

    // ── getTransactions ───────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CardTransactionListResponse> getTransactions(
            String cardNumber, Pageable pageable) {

        SmartCard card = loadCard(cardNumber);

        Page<Transaction> page = transactionRepository.findBySmartCardId(card.getId(), pageable);

        Page<CardTransactionListResponse> mapped = page.map(t -> new CardTransactionListResponse(
                t.getId(),
                t.getReferenceNumber(),
                t.getTransactionType(),
                t.getAmount(),
                t.getBalanceBefore(),
                t.getBalanceAfter(),
                t.getStation() != null ? t.getStation().getStationName() : "N/A",
                t.getStation() != null ? t.getStation().getStationCode()  : "N/A",
                t.getOperator() != null ? t.getOperator().getFullName()   : "System",
                t.getTransactionTime(),
                t.getTransactionStatus(),
                t.getRemarks()
        ));

        return PagedResponse.from(mapped);
    }

    // ── getJourney ────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public JourneyInfo getJourney(String cardNumber) {
        SmartCard card = loadCard(cardNumber);
        return buildJourneyInfo(card);
    }

    // ── adjust ────────────────────────────────────────────────

    @Override
    public AdjustmentResponse adjust(String cardNumber,
                                     AdjustmentRequest request,
                                     String operatorUsername) {
        log.info("Adjustment on card [{}] type={} amount={} by operator={}",
                 cardNumber, request.adjustmentType(), request.amount(), operatorUsername);

        SmartCard card = loadCard(cardNumber);

        // Guard: do not adjust on a permanently closed status
        if (card.getStatus() == CardStatus.LOST || card.getStatus() == CardStatus.DAMAGED) {
            throw new BusinessException("CARD_INELIGIBLE",
                    "Adjustments cannot be applied to cards with status: " + card.getStatus());
        }

        Operator operator = operatorRepository.findByUsername(operatorUsername)
                .orElseThrow(() -> new BusinessException("OPERATOR_NOT_FOUND",
                        "Operator not found: " + operatorUsername));

        BigDecimal balanceBefore = card.getBalance();
        BigDecimal balanceAfter  = balanceBefore.add(request.amount());

        // Guard: balance cannot go below zero
        if (balanceAfter.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("INSUFFICIENT_BALANCE",
                    String.format("Adjustment of ₹%.2f would make balance negative. " +
                                  "Current balance: ₹%.2f",
                                  request.amount(), balanceBefore));
        }

        // Update card balance
        card.setBalance(balanceAfter);
        smartCardRepository.save(card);

        // Persist Adjustment record
        Adjustment adj = new Adjustment();
        adj.setSmartCard(card);
        adj.setOperator(operator);
        adj.setAuthorisedBy(operator);          // same operator authorises in TOM context
        adj.setAdjustmentType(request.adjustmentType());
        adj.setAmount(request.amount());
        adj.setBalanceBefore(balanceBefore);
        adj.setBalanceAfter(balanceAfter);
        adj.setAdjustmentTime(LocalDateTime.now());
        adj.setReason(request.reason());
        adj.setStatus(AdjustmentStatus.APPROVED);
        adj.setReferenceTicket(request.referenceTicket());

        Adjustment saved = adjustmentRepository.save(adj);

        log.info("Adjustment complete — card: {}, adj ID: {}, new balance: ₹{}",
                 cardNumber, saved.getId(), balanceAfter);

        return new AdjustmentResponse(
                saved.getId(),
                card.getCardNumber(),
                card.getHolderName(),
                saved.getAdjustmentType(),
                saved.getAmount(),
                saved.getBalanceBefore(),
                saved.getBalanceAfter(),
                balanceAfter,
                saved.getStatus(),
                saved.getReason(),
                saved.getReferenceTicket(),
                operator.getFullName(),
                saved.getAdjustmentTime()
        );
    }

    // ── Private builders ──────────────────────────────────────

    private SmartCard loadCard(String cardNumber) {
        return smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));
    }

    private CardInfo buildCardInfo(SmartCard card) {
        LocalDate today      = LocalDate.now();
        boolean   expired    = card.getExpiryDate().isBefore(today);
        int       daysToExp  = expired ? 0
                : (int) ChronoUnit.DAYS.between(today, card.getExpiryDate());

        return new CardInfo(
                card.getId(),
                card.getCardNumber(),
                card.getCardType(),
                card.getStatus(),
                card.getIssueDate(),
                card.getExpiryDate(),
                card.getHolderName(),
                card.getMobileNumber(),
                card.getEmail(),
                card.getTripCount(),
                card.getTotalRecharged(),
                card.getCreatedAt(),
                card.getUpdatedAt(),
                expired,
                daysToExp
        );
    }

    private CustomerInfo buildCustomerInfo(Customer c) {
        if (c == null) return null;
        return new CustomerInfo(
                c.getId(),
                c.getFirstName(),
                c.getLastName(),
                c.getGender(),
                c.getDateOfBirth(),
                c.getMobileNumber(),
                c.getEmail(),
                c.getCustomerCategory(),
                c.getIdType(),
                c.getIdNumber(),
                c.getKycVerified(),
                c.getKycVerifiedAt()
        );
    }

    private BalanceInfo buildBalanceInfo(SmartCard card) {
        // In a software-only system chip == host balance.
        BigDecimal chip       = card.getBalance();
        BigDecimal host       = card.getBalance();   // mirrors chip in demo
        BigDecimal diff       = chip.subtract(host);
        BigDecimal totalSpent = computeTotalSpent(card.getId());

        return new BalanceInfo(
                chip,
                host,
                diff,
                diff.compareTo(BigDecimal.ZERO) == 0,
                card.getTotalRecharged(),
                totalSpent
        );
    }

    private BigDecimal computeTotalSpent(UUID cardId) {
        // Sum all TRIP_DEBIT transaction amounts
        return transactionRepository
                .findBySmartCardIdAndTransactionType(
                        cardId, TransactionType.TRIP_DEBIT,
                        PageRequest.of(0, Integer.MAX_VALUE,
                                Sort.by("transactionTime").descending()))
                .getContent()
                .stream()
                .filter(t -> t.getTransactionStatus() == TransactionStatus.SUCCESS)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /**
     * Simulates journey status by inspecting the card's most recent
     * TRIP_DEBIT transactions.
     *
     * <p>Simulation rules:</p>
     * <ul>
     *   <li>If no TRIP_DEBIT exists → {@code NO_JOURNEY}</li>
     *   <li>If the latest TRIP_DEBIT was within the last {@value #JOURNEY_TIMEOUT_H} hours
     *       and has odd count (unpaired) → {@code IN_JOURNEY}</li>
     *   <li>If the latest TRIP_DEBIT is older than timeout → {@code INCOMPLETE} (no exit)</li>
     *   <li>Otherwise → {@code COMPLETED}</li>
     * </ul>
     */
    private JourneyInfo buildJourneyInfo(SmartCard card) {
        Page<Transaction> tripPage = transactionRepository
                .findBySmartCardIdAndTransactionType(
                        card.getId(), TransactionType.TRIP_DEBIT,
                        PageRequest.of(0, 2, Sort.by("transactionTime").descending()));

        List<Transaction> trips = tripPage.getContent();

        if (trips.isEmpty()) {
            return noJourney();
        }

        Transaction lastTrip = trips.get(0);
        LocalDateTime now    = LocalDateTime.now();
        long hoursAgo        = ChronoUnit.HOURS.between(lastTrip.getTransactionTime(), now);

        // Simulate: odd number of total trips → still IN_JOURNEY
        long totalTrips = tripPage.getTotalElements();
        boolean likelyInJourney = (totalTrips % 2 != 0) && hoursAgo < JOURNEY_TIMEOUT_H;

        if (likelyInJourney) {
            return new JourneyInfo(
                    JourneyStatus.IN_JOURNEY,
                    lastTrip.getStation() != null ? lastTrip.getStation().getStationCode() : "???",
                    lastTrip.getStation() != null ? lastTrip.getStation().getStationName() : "Unknown Station",
                    lastTrip.getTransactionTime(),
                    null, null, null, null,
                    lastTrip.getReferenceNumber()
            );
        }

        if (hoursAgo > JOURNEY_TIMEOUT_H && totalTrips % 2 != 0) {
            // Entry without exit beyond timeout = incomplete
            return new JourneyInfo(
                    JourneyStatus.INCOMPLETE,
                    lastTrip.getStation() != null ? lastTrip.getStation().getStationCode() : "???",
                    lastTrip.getStation() != null ? lastTrip.getStation().getStationName() : "Unknown Station",
                    lastTrip.getTransactionTime(),
                    null, null, null,
                    lastTrip.getAmount(),
                    lastTrip.getReferenceNumber()
            );
        }

        // Completed journey — last two TRIP_DEBITs represent entry + exit
        Transaction exitTrip  = trips.get(0);
        Transaction entryTrip = trips.size() > 1 ? trips.get(1) : trips.get(0);

        return new JourneyInfo(
                JourneyStatus.COMPLETED,
                entryTrip.getStation() != null ? entryTrip.getStation().getStationCode() : "N/A",
                entryTrip.getStation() != null ? entryTrip.getStation().getStationName() : "N/A",
                entryTrip.getTransactionTime(),
                exitTrip.getStation()  != null ? exitTrip.getStation().getStationCode()  : "N/A",
                exitTrip.getStation()  != null ? exitTrip.getStation().getStationName()  : "N/A",
                exitTrip.getTransactionTime(),
                exitTrip.getAmount(),
                exitTrip.getReferenceNumber()
        );
    }

    private JourneyInfo noJourney() {
        return new JourneyInfo(
                JourneyStatus.NO_JOURNEY,
                null, null, null, null, null, null, null, null
        );
    }

    private List<TransactionItem> loadRecentTransactions(UUID cardId) {
        Pageable top10 = PageRequest.of(0, RECENT_TX_LIMIT,
                Sort.by("transactionTime").descending());

        return transactionRepository.findBySmartCardId(cardId, top10)
                .getContent()
                .stream()
                .map(t -> new TransactionItem(
                        t.getId(),
                        t.getReferenceNumber(),
                        t.getTransactionType(),
                        t.getAmount(),
                        t.getBalanceBefore(),
                        t.getBalanceAfter(),
                        t.getStation()  != null ? t.getStation().getStationName()  : "N/A",
                        t.getOperator() != null ? t.getOperator().getFullName()    : "System",
                        t.getTransactionTime(),
                        t.getTransactionStatus(),
                        t.getRemarks()
                ))
                .collect(Collectors.toList());
    }
}
