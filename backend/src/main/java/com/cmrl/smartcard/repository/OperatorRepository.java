package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.operator.OperatorRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Operator} persistence operations.
 */
@Repository
public interface OperatorRepository
        extends JpaRepository<Operator, UUID>, JpaSpecificationExecutor<Operator> {

    Optional<Operator> findByUsername(String username);

    Optional<Operator> findByEmployeeId(String employeeId);

    boolean existsByUsername(String username);

    boolean existsByEmployeeId(String employeeId);

    Page<Operator> findByIsActiveTrue(Pageable pageable);

    Page<Operator> findByRole(OperatorRole role, Pageable pageable);

    List<Operator> findByAssignedStationId(UUID stationId);

    List<Operator> findByAssignedStationIdAndIsActiveTrue(UUID stationId);

    Page<Operator> findByFullNameContainingIgnoreCase(String name, Pageable pageable);
}
