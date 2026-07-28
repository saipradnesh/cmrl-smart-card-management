package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Transaction} persistence operations.
 */
@Repository
public interface TransactionRepository
        extends JpaRepository<Transaction, UUID>, JpaSpecificationExecutor<Transaction> {

    Optional<Transaction> findByReferenceNumber(String referenceNumber);

    boolean existsByReferenceNumber(String referenceNumber);

    Page<Transaction> findBySmartCardId(UUID smartCardId, Pageable pageable);

    Page<Transaction> findBySmartCardIdAndTransactionType(
            UUID smartCardId, TransactionType type, Pageable pageable);

    Page<Transaction> findBySmartCardIdAndTransactionStatus(
            UUID smartCardId, TransactionStatus status, Pageable pageable);

    Page<Transaction> findByOperatorId(UUID operatorId, Pageable pageable);

    Page<Transaction> findByStationId(UUID stationId, Pageable pageable);

    Page<Transaction> findByTransactionTimeBetween(
            LocalDateTime from, LocalDateTime to, Pageable pageable);

    Page<Transaction> findByStationIdAndTransactionTimeBetween(
            UUID stationId, LocalDateTime from, LocalDateTime to, Pageable pageable);

    /** Sum of recharge amounts for a specific card. */
    @Query("""
            SELECT COALESCE(SUM(t.amount), 0)
            FROM Transaction t
            WHERE t.smartCard.id = :cardId
              AND t.transactionType = 'RECHARGE'
              AND t.transactionStatus = 'SUCCESS'
            """)
    BigDecimal sumRechargeAmountByCardId(@Param("cardId") UUID cardId);

    /** Daily transaction count per station for reporting. */
    @Query("""
            SELECT COUNT(t)
            FROM Transaction t
            WHERE t.station.id = :stationId
              AND t.transactionTime >= :from
              AND t.transactionTime < :to
            """)
    long countByStationAndDateRange(@Param("stationId") UUID stationId,
                                    @Param("from") LocalDateTime from,
                                    @Param("to") LocalDateTime to);

    long countByOperatorIdAndTransactionTypeAndTransactionStatusAndTransactionTimeBetween(
            UUID operatorId, TransactionType transactionType, TransactionStatus status, LocalDateTime from, LocalDateTime to);

    long countByOperatorIdAndTransactionStatusAndTransactionTimeBetween(
            UUID operatorId, TransactionStatus status, LocalDateTime from, LocalDateTime to);
}
