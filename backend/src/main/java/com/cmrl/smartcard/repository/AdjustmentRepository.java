package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.adjustment.Adjustment;
import com.cmrl.smartcard.domain.adjustment.AdjustmentStatus;
import com.cmrl.smartcard.domain.adjustment.AdjustmentType;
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
 * Repository for {@link Adjustment} persistence operations.
 */
@Repository
public interface AdjustmentRepository
        extends JpaRepository<Adjustment, UUID>, JpaSpecificationExecutor<Adjustment> {

    Page<Adjustment> findBySmartCardId(UUID smartCardId, Pageable pageable);

    Page<Adjustment> findByOperatorId(UUID operatorId, Pageable pageable);

    Page<Adjustment> findByAuthorisedById(UUID authorisedById, Pageable pageable);

    Page<Adjustment> findByStatus(AdjustmentStatus status, Pageable pageable);

    Page<Adjustment> findByAdjustmentType(AdjustmentType type, Pageable pageable);

    Page<Adjustment> findByAdjustmentTimeBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);

    Optional<Adjustment> findByReferenceTicket(String referenceTicket);

    /** Adjustments pending supervisor approval. */
    Page<Adjustment> findByStatusOrderByAdjustmentTimeAsc(AdjustmentStatus status, Pageable pageable);

    /** Total net adjustment amount applied to a card. */
    @Query("""
            SELECT COALESCE(SUM(a.amount), 0)
            FROM Adjustment a
            WHERE a.smartCard.id = :cardId
              AND a.status = 'APPROVED'
            """)
    BigDecimal sumApprovedAdjustmentsByCard(@Param("cardId") UUID cardId);
}
