package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.payment.Payment;
import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.payment.PaymentStatus;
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
 * Repository for {@link Payment} persistence operations.
 */
@Repository
public interface PaymentRepository
        extends JpaRepository<Payment, UUID>, JpaSpecificationExecutor<Payment> {

    Optional<Payment> findByPaymentReference(String paymentReference);

    Optional<Payment> findByGatewayTransactionId(String gatewayTransactionId);

    boolean existsByPaymentReference(String paymentReference);

    Page<Payment> findBySmartCardId(UUID smartCardId, Pageable pageable);

    Page<Payment> findByOperatorId(UUID operatorId, Pageable pageable);

    Page<Payment> findByStationId(UUID stationId, Pageable pageable);

    Page<Payment> findByPaymentStatus(PaymentStatus status, Pageable pageable);

    Page<Payment> findByPaymentMode(PaymentMode mode, Pageable pageable);

    Page<Payment> findByPaymentTimeBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);

    Page<Payment> findByStationIdAndPaymentTimeBetween(
            UUID stationId, LocalDateTime from, LocalDateTime to, Pageable pageable);

    /** Sum of successful payments for a station within a date range — for shift reconciliation. */
    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.station.id = :stationId
              AND p.paymentStatus = 'SUCCESS'
              AND p.paymentTime >= :from
              AND p.paymentTime < :to
            """)
    BigDecimal sumSuccessfulPaymentsByStation(@Param("stationId") UUID stationId,
                                               @Param("from") LocalDateTime from,
                                               @Param("to") LocalDateTime to);

    /** Sum of successful cash payments for an operator's shift. */
    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.operator.id = :operatorId
              AND p.paymentMode = 'CASH'
              AND p.paymentStatus = 'SUCCESS'
              AND p.paymentTime >= :from
              AND p.paymentTime < :to
            """)
    BigDecimal sumCashCollectedByOperator(@Param("operatorId") UUID operatorId,
                                           @Param("from") LocalDateTime from,
                                           @Param("to") LocalDateTime to);

    /** Sum of successful payments by mode for an operator's shift. */
    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.operator.id = :operatorId
              AND p.paymentMode = :mode
              AND p.paymentStatus = 'SUCCESS'
              AND p.paymentTime >= :from
              AND p.paymentTime < :to
            """)
    BigDecimal sumByOperatorAndMode(@Param("operatorId") UUID operatorId,
                                    @Param("mode") PaymentMode mode,
                                    @Param("from") LocalDateTime from,
                                    @Param("to") LocalDateTime to);
}
