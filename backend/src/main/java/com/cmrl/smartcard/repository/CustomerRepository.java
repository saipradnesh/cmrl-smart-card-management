package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.customer.CustomerCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Customer} persistence operations.
 */
@Repository
public interface CustomerRepository
        extends JpaRepository<Customer, UUID>, JpaSpecificationExecutor<Customer> {

    Optional<Customer> findByMobileNumber(String mobileNumber);

    Optional<Customer> findByEmail(String email);

    Optional<Customer> findByIdNumber(String idNumber);

    boolean existsByMobileNumber(String mobileNumber);

    boolean existsByEmail(String email);

    boolean existsByIdNumber(String idNumber);

    Page<Customer> findByIsActiveTrue(Pageable pageable);

    Page<Customer> findByCustomerCategory(CustomerCategory category, Pageable pageable);

    Page<Customer> findByKycVerifiedFalseAndIsActiveTrue(Pageable pageable);

    /**
     * Full-text style search across first name, last name, mobile and email.
     */
    @Query("""
            SELECT c FROM Customer c
            WHERE LOWER(CONCAT(c.firstName, ' ', COALESCE(c.lastName, ''))) LIKE LOWER(CONCAT('%', :query, '%'))
               OR c.mobileNumber LIKE CONCAT('%', :query, '%')
               OR LOWER(COALESCE(c.email, ''))  LIKE LOWER(CONCAT('%', :query, '%'))
            """)
    Page<Customer> searchByNameOrContact(@Param("query") String query, Pageable pageable);
}
