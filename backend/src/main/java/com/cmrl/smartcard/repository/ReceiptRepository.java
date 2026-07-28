package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.receipt.PrintStatus;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.receipt.ReceiptType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Receipt} persistence operations.
 */
@Repository
public interface ReceiptRepository
        extends JpaRepository<Receipt, UUID>, JpaSpecificationExecutor<Receipt> {

    Optional<Receipt> findByReceiptNumber(String receiptNumber);

    Optional<Receipt> findByTransactionId(UUID transactionId);

    boolean existsByReceiptNumber(String receiptNumber);

    Page<Receipt> findByOperatorId(UUID operatorId, Pageable pageable);

    Page<Receipt> findByStationId(UUID stationId, Pageable pageable);

    Page<Receipt> findByReceiptType(ReceiptType type, Pageable pageable);

    Page<Receipt> findByPrintStatus(PrintStatus printStatus, Pageable pageable);

    Page<Receipt> findByIssuedAtBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);

    Page<Receipt> findByCardNumber(String cardNumber, Pageable pageable);

    Page<Receipt> findByStationIdAndIssuedAtBetween(
            UUID stationId, LocalDateTime from, LocalDateTime to, Pageable pageable);
}
