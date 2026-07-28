package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.shiftlog.ShiftLog;
import com.cmrl.smartcard.domain.shiftlog.ShiftStatus;
import com.cmrl.smartcard.domain.shiftlog.ShiftType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link ShiftLog} persistence operations.
 */
@Repository
public interface ShiftLogRepository
        extends JpaRepository<ShiftLog, UUID>, JpaSpecificationExecutor<ShiftLog> {

    Page<ShiftLog> findByOperatorId(UUID operatorId, Pageable pageable);

    Page<ShiftLog> findByStationId(UUID stationId, Pageable pageable);

    Page<ShiftLog> findByShiftStatus(ShiftStatus status, Pageable pageable);

    Page<ShiftLog> findByShiftType(ShiftType type, Pageable pageable);

    Page<ShiftLog> findByShiftStartBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);

    Page<ShiftLog> findByStationIdAndShiftStartBetween(
            UUID stationId, LocalDateTime from, LocalDateTime to, Pageable pageable);

    /** Find the currently open shift for an operator (at most one should exist). */
    Optional<ShiftLog> findByOperatorIdAndShiftStatus(UUID operatorId, ShiftStatus status);

    /** All open shifts across all stations — for supervisor dashboard. */
    List<ShiftLog> findByShiftStatusOrderByShiftStartAsc(ShiftStatus status);

    /** Check if an operator has any open shift at a specific station. */
    boolean existsByOperatorIdAndStationIdAndShiftStatus(
            UUID operatorId, UUID stationId, ShiftStatus status);

    /** Shifts by device — useful for device-level reconciliation. */
    @Query("""
            SELECT sl FROM ShiftLog sl
            WHERE sl.device.id = :deviceId
              AND sl.shiftStart >= :from
              AND sl.shiftStart < :to
            ORDER BY sl.shiftStart DESC
            """)
    List<ShiftLog> findByDeviceAndDateRange(@Param("deviceId") UUID deviceId,
                                             @Param("from") LocalDateTime from,
                                             @Param("to") LocalDateTime to);
}
