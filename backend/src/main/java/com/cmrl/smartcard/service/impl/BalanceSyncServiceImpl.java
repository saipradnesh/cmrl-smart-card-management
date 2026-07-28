package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.operator.Operator;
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
import com.cmrl.smartcard.dto.sync.BalanceSyncInfoResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncRequest;
import com.cmrl.smartcard.dto.sync.BalanceSyncResponse;
import com.cmrl.smartcard.dto.sync.SyncHistoryItem;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.BalanceSyncService;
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
 * Balance Sync workflow implementation.
 *
 * <h3>Sync algorithm:</h3>
 * <pre>
 *   availableCapacity = MAX_CHIP_BALANCE - chipBalance
 *   transferAmount    = min(hostBalance, availableCapacity)
 *   newChipBalance    = chipBalance  + transferAmount
 *   newHostBalance    = hostBalance  - transferAmount
 * </pre>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BalanceSyncServiceImpl implements BalanceSyncService {

    private static final BigDecimal MAX_CHIP_BALANCE = new BigDecimal("2000.00");

    private final SmartCardRepository   smartCardRepository;
    private final TransactionRepository transactionRepository;
    private final ReceiptRepository     receiptRepository;
    private final OperatorRepository    operatorRepository;

    // ── getCardSyncInfo ───────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public BalanceSyncInfoResponse getCardSyncInfo(String cardNumber) {
        SmartCard card = loadCard(cardNumber);
        return buildSyncInfo(card);
    }

    // ── executeSync ───────────────────────────────────────────

    @Override
    @Transactional
    public BalanceSyncResponse executeSync(BalanceSyncRequest request, String operatorUsername) {
        log.info("Balance sync — card: {}, operator: {}", request.cardNumber(), operatorUsername);

        SmartCard card = loadCard(request.cardNumber());

        // Guard: card must be ACTIVE
        if (card.getStatus() != CardStatus.ACTIVE) {
            throw new BusinessException("CARD_NOT_ACTIVE",
                    "Only ACTIVE cards can be synchronised. Current status: " + card.getStatus());
        }

        BigDecimal chipBalance = card.getBalance();
        BigDecimal hostBalance = card.getHostBalance();

        // Guard: nothing to sync
        if (hostBalance.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("NO_HOST_BALANCE",
                    "No balance available for synchronisation. Host balance is ₹0.");
        }

        // Guard: chip already at maximum
        if (chipBalance.compareTo(MAX_CHIP_BALANCE) >= 0) {
            throw new BusinessException("CHIP_AT_MAX",
                    "Chip balance is already at maximum capacity (₹2000). No sync required.");
        }

        // Compute transfer
        BigDecimal availableCapacity = MAX_CHIP_BALANCE.subtract(chipBalance);
        BigDecimal transferAmount    = hostBalance.min(availableCapacity);

        BigDecimal newChipBalance = chipBalance.add(transferAmount);
        BigDecimal newHostBalance = hostBalance.subtract(transferAmount);

        // Resolve operator + station
        Operator operator = operatorRepository.findByUsername(operatorUsername)
                .orElseThrow(() -> new BusinessException("OPERATOR_NOT_FOUND",
                        "Operator not found: " + operatorUsername));
        Station station = operator.getAssignedStation();
        if (station == null) {
            throw new BusinessException("STATION_NOT_ASSIGNED",
                    "Operator has no assigned station.");
        }

        // Update card
        card.setBalance(newChipBalance);
        card.setHostBalance(newHostBalance);
        smartCardRepository.save(card);

        // Persist BALANCE_SYNC Transaction
        String txnRef = "SYN" + System.currentTimeMillis()
                + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();

        Transaction txn = new Transaction();
        txn.setSmartCard(card);
        txn.setOperator(operator);
        txn.setStation(station);
        txn.setTransactionType(TransactionType.BALANCE_SYNC);
        txn.setAmount(transferAmount);
        txn.setBalanceBefore(chipBalance);
        txn.setBalanceAfter(newChipBalance);
        txn.setReferenceNumber(txnRef);
        txn.setTransactionTime(LocalDateTime.now());
        txn.setTransactionStatus(TransactionStatus.SUCCESS);
        txn.setRemarks(String.format(
                "Balance sync — chip: ₹%.2f→₹%.2f | host: ₹%.2f→₹%.2f | transferred: ₹%.2f",
                chipBalance, newChipBalance, hostBalance, newHostBalance, transferAmount));
        Transaction savedTxn = transactionRepository.save(txn);

        // Persist Receipt
        String receiptNumber = "RCP-" + LocalDate.now().getYear()
                + "-" + String.format("%08d", System.currentTimeMillis() % 100_000_000L);

        Receipt receipt = new Receipt();
        receipt.setTransaction(savedTxn);
        receipt.setOperator(operator);
        receipt.setStation(station);
        receipt.setReceiptNumber(receiptNumber);
        receipt.setReceiptType(ReceiptType.RECHARGE); // closest type; BALANCE_SYNC not in enum
        receipt.setIssuedAt(LocalDateTime.now());
        receipt.setCardNumber(card.getCardNumber());
        receipt.setHolderName(card.getHolderName());
        receipt.setTransactionAmount(transferAmount);
        receipt.setBalanceBefore(chipBalance);
        receipt.setBalanceAfter(newChipBalance);
        receipt.setStationName(station.getStationName());
        receipt.setOperatorName(operator.getFullName());
        receipt.setPrintStatus(PrintStatus.NOT_PRINTED);
        receipt.setReprintCount(0);
        receiptRepository.save(receipt);

        log.info("Sync complete — card: {}, transferred: ₹{}, chip: ₹{}→₹{}, host: ₹{}→₹{}, receipt: {}",
                card.getCardNumber(), transferAmount, chipBalance, newChipBalance,
                hostBalance, newHostBalance, receiptNumber);

        return new BalanceSyncResponse(
                card.getId(), card.getCardNumber(), card.getCardType(),
                card.getHolderName(), card.getMobileNumber(),
                chipBalance, newChipBalance,
                hostBalance, newHostBalance, transferAmount,
                savedTxn.getId(), savedTxn.getReferenceNumber(), savedTxn.getTransactionTime(),
                receiptNumber, operator.getFullName(), station.getStationName()
        );
    }

    // ── getSyncHistory ────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<SyncHistoryItem> getSyncHistory(String cardNumber, Pageable pageable) {
        SmartCard card = loadCard(cardNumber);

        Page<Transaction> page = transactionRepository
                .findBySmartCardIdAndTransactionType(
                        card.getId(), TransactionType.BALANCE_SYNC, pageable);

        Page<SyncHistoryItem> mapped = page.map(txn -> {
            Receipt rct    = txn.getReceipt();
            String  rctNum = rct  != null ? rct.getReceiptNumber()               : null;
            String  stName = txn.getStation()  != null ? txn.getStation().getStationName()  : "N/A";
            String  opName = txn.getOperator() != null ? txn.getOperator().getFullName()    : "System";

            // Parse host balances from remarks for history
            BigDecimal hostBefore = parseRemarkField(txn.getRemarks(), "host: ₹", "→");
            BigDecimal hostAfter  = parseRemarkField(txn.getRemarks(), "→₹", " |");

            return new SyncHistoryItem(
                    txn.getId(),
                    txn.getReferenceNumber(),
                    txn.getAmount(),
                    txn.getBalanceBefore(),
                    txn.getBalanceAfter(),
                    hostBefore,
                    hostAfter,
                    txn.getTransactionStatus(),
                    txn.getTransactionTime(),
                    opName, stName, rctNum
            );
        });

        return PagedResponse.from(mapped);
    }

    // ── Helpers ───────────────────────────────────────────────

    private SmartCard loadCard(String cardNumber) {
        return smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));
    }

    private BalanceSyncInfoResponse buildSyncInfo(SmartCard card) {
        BigDecimal chip       = card.getBalance();
        BigDecimal host       = card.getHostBalance();
        BigDecimal available  = MAX_CHIP_BALANCE.subtract(chip).max(BigDecimal.ZERO);
        BigDecimal pending    = host.min(available);

        boolean canSync;
        String  msg;

        if (card.getStatus() != CardStatus.ACTIVE) {
            canSync = false;
            msg = "Card is not ACTIVE. Current status: " + card.getStatus();
        } else if (host.compareTo(BigDecimal.ZERO) <= 0) {
            canSync = false;
            msg = "No balance available for synchronisation. Host balance is ₹0.";
        } else if (chip.compareTo(MAX_CHIP_BALANCE) >= 0) {
            canSync = false;
            msg = "Chip balance is already at maximum capacity (₹2000). No sync required.";
        } else {
            canSync = true;
            msg = String.format("₹%.2f will be transferred from host to chip.", pending);
        }

        return new BalanceSyncInfoResponse(
                card.getId(), card.getCardNumber(), card.getCardType(),
                card.getStatus(), card.getHolderName(), card.getMobileNumber(),
                card.getIssueDate(), card.getExpiryDate(),
                chip, host, MAX_CHIP_BALANCE, available, pending,
                canSync, msg
        );
    }

    private BigDecimal parseRemarkField(String remarks, String prefix, String suffix) {
        if (remarks == null) return BigDecimal.ZERO;
        try {
            int start = remarks.indexOf(prefix);
            if (start < 0) return BigDecimal.ZERO;
            start += prefix.length();
            int end = remarks.indexOf(suffix, start);
            String raw = (end > 0 ? remarks.substring(start, end) : remarks.substring(start)).trim();
            return new BigDecimal(raw);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }
}
