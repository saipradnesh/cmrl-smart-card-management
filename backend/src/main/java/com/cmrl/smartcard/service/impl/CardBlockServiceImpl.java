package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.otp.OtpRecord;
import com.cmrl.smartcard.domain.otp.OtpStatus;
import com.cmrl.smartcard.domain.receipt.PrintStatus;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.receipt.ReceiptType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.dto.block.BlockReason;
import com.cmrl.smartcard.dto.block.CardBlockResponse;
import com.cmrl.smartcard.dto.block.CustomerSearchResponse;
import com.cmrl.smartcard.dto.block.GenerateOtpRequest;
import com.cmrl.smartcard.dto.block.GenerateOtpResponse;
import com.cmrl.smartcard.dto.block.VerifyOtpAndBlockRequest;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.CustomerRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.OtpRecordRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.CardBlockService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Card Block workflow implementation.
 *
 * <h3>Step 1 — searchCustomer</h3>
 * Loads customer by mobile number; filters their cards to ACTIVE only.
 *
 * <h3>Step 2 — generateOtp</h3>
 * Validates card is ACTIVE → generates 6-digit OTP → persists OtpRecord
 * → simulates SMS (logs the OTP) → returns OTP in dev mode only.
 *
 * <h3>Step 3 — verifyOtpAndBlock (single {@code @Transactional})</h3>
 * Loads OtpRecord → validates PENDING + not expired + code matches
 * → marks OTP USED → updates card to BLOCKED → persists CARD_BLOCK
 * Transaction → persists Receipt → returns CardBlockResponse.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CardBlockServiceImpl implements CardBlockService {

    private static final int    MAX_OTP_ATTEMPTS = 3;
    private static final BigDecimal ZERO          = BigDecimal.ZERO;

    private final CustomerRepository    customerRepository;
    private final SmartCardRepository   smartCardRepository;
    private final OtpRecordRepository   otpRecordRepository;
    private final TransactionRepository transactionRepository;
    private final ReceiptRepository     receiptRepository;
    private final OperatorRepository    operatorRepository;

    private final SecureRandom rng = new SecureRandom();

    /** True when running under dev or default profile — OTP is echoed in response. */
    @Value("${spring.profiles.active:default}")
    private String activeProfile;

    // ── searchCustomer ────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public CustomerSearchResponse searchCustomer(String mobileNumber) {
        log.debug("Card-block customer search — mobile: {}", mobileNumber);

        Customer customer = customerRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer", "mobileNumber", mobileNumber));

        if (!customer.getIsActive()) {
            throw new BusinessException("CUSTOMER_INACTIVE",
                    "Customer account is inactive. Contact support.");
        }

        List<SmartCard> activeCards = smartCardRepository
                .findByCustomerId(customer.getId())
                .stream()
                .filter(c -> c.getStatus() == CardStatus.ACTIVE)
                .collect(Collectors.toList());

        String fullName = customer.getFirstName()
                + (customer.getLastName() != null ? " " + customer.getLastName() : "");

        List<CustomerSearchResponse.CardSummary> summaries = activeCards.stream()
                .map(c -> new CustomerSearchResponse.CardSummary(
                        c.getId(), c.getCardNumber(), c.getCardType(),
                        c.getStatus(), c.getBalance(),
                        c.getIssueDate(), c.getExpiryDate()))
                .collect(Collectors.toList());

        return new CustomerSearchResponse(
                customer.getId(), fullName,
                customer.getMobileNumber(), customer.getEmail(),
                customer.getCustomerCategory(), customer.getKycVerified(),
                summaries
        );
    }

    // ── generateOtp ───────────────────────────────────────────

    @Override
    @Transactional
    public GenerateOtpResponse generateOtp(GenerateOtpRequest request, String operatorUsername) {
        log.info("OTP generation — cardId: {}, reason: {}, operator: {}",
                 request.cardId(), request.blockReason(), operatorUsername);

        SmartCard card = smartCardRepository.findById(request.cardId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "id", request.cardId().toString()));

        // Card must be ACTIVE to block
        if (card.getStatus() != CardStatus.ACTIVE) {
            throw new BusinessException("CARD_NOT_ACTIVE",
                    String.format("Card [%s] is not ACTIVE — current status: %s.",
                                  card.getCardNumber(), card.getStatus()));
        }

        Customer customer = card.getCustomer();
        if (customer == null) {
            throw new BusinessException("NO_CUSTOMER",
                    "Card has no registered customer. OTP-based block is not possible for anonymous cards.");
        }

        // Expire stale OTPs before checking for duplicates
        otpRecordRepository.expireStaleOtps(LocalDateTime.now());

        // Prevent OTP spam — max 1 PENDING OTP per card at a time
        long pending = otpRecordRepository.countBySmartCardIdAndStatus(
                card.getId(), OtpStatus.PENDING);
        if (pending > 0) {
            throw new BusinessException("OTP_ALREADY_PENDING",
                    "An active OTP already exists for this card. Please wait for it to expire (5 minutes) or use the existing one.");
        }

        // Generate a 6-digit numeric OTP
        String otpCode = String.format("%06d", rng.nextInt(1_000_000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OtpRecord.OTP_TTL_MINUTES);

        OtpRecord otp = new OtpRecord();
        otp.setCustomer(customer);
        otp.setSmartCard(card);
        otp.setOtpCode(otpCode);
        otp.setExpiresAt(expiresAt);
        otp.setStatus(OtpStatus.PENDING);
        otp.setSentToMobile(customer.getMobileNumber());
        otp.setAttemptCount(0);
        OtpRecord saved = otpRecordRepository.save(otp);

        // Simulate SMS delivery — log OTP (demo only, never in production)
        String maskedMobile = maskMobile(customer.getMobileNumber());
        log.info("[SMS-SIMULATED] OTP {} sent to {} for card {} — expires at {}",
                 otpCode, maskedMobile, card.getCardNumber(), expiresAt);

        boolean isDevMode = !activeProfile.contains("prod");
        return new GenerateOtpResponse(
                saved.getId(),
                maskedMobile,
                expiresAt,
                OtpRecord.OTP_TTL_MINUTES,
                isDevMode ? otpCode : null   // echo OTP in dev, suppress in prod
        );
    }

    // ── verifyOtpAndBlock ─────────────────────────────────────

    @Override
    @Transactional
    public CardBlockResponse verifyOtpAndBlock(VerifyOtpAndBlockRequest request,
                                               String operatorUsername) {
        log.info("OTP verify-and-block — otpId: {}, operator: {}",
                 request.otpId(), operatorUsername);

        // ── 1. Load OTP ───────────────────────────────────────
        OtpRecord otp = otpRecordRepository.findById(request.otpId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "OtpRecord", "id", request.otpId().toString()));

        // ── 2. Validate OTP state ─────────────────────────────
        if (otp.getStatus() == OtpStatus.USED) {
            throw new BusinessException("OTP_ALREADY_USED", "This OTP has already been used.");
        }
        if (otp.getStatus() == OtpStatus.EXPIRED
                || otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            otp.setStatus(OtpStatus.EXPIRED);
            otpRecordRepository.save(otp);
            throw new BusinessException("OTP_EXPIRED",
                    "The OTP has expired. Please generate a new one.");
        }
        if (otp.getStatus() == OtpStatus.LOCKED) {
            throw new BusinessException("OTP_LOCKED",
                    "Too many failed attempts. Please generate a new OTP.");
        }

        // ── 3. Validate code ──────────────────────────────────
        otp.setAttemptCount(otp.getAttemptCount() + 1);
        if (!otp.getOtpCode().equals(request.otpCode())) {
            if (otp.getAttemptCount() >= MAX_OTP_ATTEMPTS) {
                otp.setStatus(OtpStatus.LOCKED);
                otpRecordRepository.save(otp);
                throw new BusinessException("OTP_LOCKED",
                        "Maximum verification attempts reached. Generate a new OTP.");
            }
            otpRecordRepository.save(otp);
            int remaining = MAX_OTP_ATTEMPTS - otp.getAttemptCount();
            throw new BusinessException("OTP_INVALID",
                    String.format("Incorrect OTP. %d attempt(s) remaining.", remaining));
        }

        // ── 4. Mark OTP USED ──────────────────────────────────
        otp.setStatus(OtpStatus.USED);
        otpRecordRepository.save(otp);

        // ── 5. Re-validate card (still ACTIVE?) ───────────────
        SmartCard card = otp.getSmartCard();
        if (card.getStatus() != CardStatus.ACTIVE) {
            throw new BusinessException("CARD_NOT_ACTIVE",
                    String.format("Card [%s] is no longer ACTIVE — status: %s.",
                                  card.getCardNumber(), card.getStatus()));
        }

        // ── 6. Resolve operator + station ────────────────────
        Operator operator = operatorRepository.findByUsername(operatorUsername)
                .orElseThrow(() -> new BusinessException("OPERATOR_NOT_FOUND",
                        "Operator not found: " + operatorUsername));
        Station station = operator.getAssignedStation();
        if (station == null) {
            throw new BusinessException("STATION_NOT_ASSIGNED",
                    "Operator has no assigned station.");
        }

        // ── 7. Block the card ─────────────────────────────────
        BigDecimal balanceBefore = card.getBalance();
        card.setStatus(CardStatus.BLOCKED);
        smartCardRepository.save(card);

        // ── 8. Persist CARD_BLOCK Transaction ─────────────────
        String txnRef = "BLK" + System.currentTimeMillis()
                + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();

        Transaction txn = new Transaction();
        txn.setSmartCard(card);
        txn.setOperator(operator);
        txn.setStation(station);
        txn.setTransactionType(TransactionType.CARD_BLOCK);
        txn.setAmount(ZERO);
        txn.setBalanceBefore(balanceBefore);
        txn.setBalanceAfter(balanceBefore);   // balance unchanged on block
        txn.setReferenceNumber(txnRef);
        txn.setTransactionTime(LocalDateTime.now());
        txn.setTransactionStatus(TransactionStatus.SUCCESS);
        txn.setRemarks("Card blocked — reason: " + request.blockReason().name()
                + (request.remarks() != null ? " | note: " + request.remarks() : ""));
        Transaction savedTxn = transactionRepository.save(txn);

        // ── 9. Persist Receipt ────────────────────────────────
        String receiptNumber = "RCP-" + LocalDate.now().getYear()
                + "-" + String.format("%08d", System.currentTimeMillis() % 100_000_000L);

        Receipt receipt = new Receipt();
        receipt.setTransaction(savedTxn);
        receipt.setOperator(operator);
        receipt.setStation(station);
        receipt.setReceiptNumber(receiptNumber);
        receipt.setReceiptType(ReceiptType.CARD_BLOCK);
        receipt.setIssuedAt(LocalDateTime.now());
        receipt.setCardNumber(card.getCardNumber());
        receipt.setHolderName(card.getHolderName());
        receipt.setTransactionAmount(ZERO);
        receipt.setBalanceBefore(balanceBefore);
        receipt.setBalanceAfter(balanceBefore);
        receipt.setStationName(station.getStationName());
        receipt.setOperatorName(operator.getFullName());
        receipt.setPrintStatus(PrintStatus.NOT_PRINTED);
        receipt.setReprintCount(0);
        receiptRepository.save(receipt);

        log.info("Card [{}] blocked — reason: {}, txnRef: {}, receipt: {}, operator: {}",
                 card.getCardNumber(), request.blockReason(), txnRef, receiptNumber, operatorUsername);

        return new CardBlockResponse(
                card.getId(), card.getCardNumber(), card.getCardType(),
                card.getStatus(), card.getBalance(),
                card.getIssueDate(), card.getExpiryDate(),
                card.getHolderName(), card.getMobileNumber(),
                request.blockReason(), request.remarks(),
                savedTxn.getId(), savedTxn.getReferenceNumber(), savedTxn.getTransactionTime(),
                receiptNumber, operator.getFullName(), station.getStationName()
        );
    }

    // ── Helpers ───────────────────────────────────────────────

    private String maskMobile(String mobile) {
        if (mobile == null || mobile.length() < 4) return "****";
        return "XXXXXX" + mobile.substring(mobile.length() - 4);
    }
}
