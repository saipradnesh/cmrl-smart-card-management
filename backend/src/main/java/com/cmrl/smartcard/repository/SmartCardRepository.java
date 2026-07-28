package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link SmartCard} persistence operations.
 */
@Repository
public interface SmartCardRepository
        extends JpaRepository<SmartCard, UUID>, JpaSpecificationExecutor<SmartCard> {

    Optional<SmartCard> findByCardNumber(String cardNumber);

    boolean existsByCardNumber(String cardNumber);

    Page<SmartCard> findByStatus(CardStatus status, Pageable pageable);

    Page<SmartCard> findByCardType(CardType cardType, Pageable pageable);

    Page<SmartCard> findByStatusAndCardType(CardStatus status, CardType cardType, Pageable pageable);

    Page<SmartCard> findByHolderNameContainingIgnoreCase(String holderName, Pageable pageable);

    /** All cards belonging to a given customer. */
    List<SmartCard> findByCustomerId(UUID customerId);

    /** Cards expiring on or before a given date — used for expiry alerts. */
    Page<SmartCard> findByExpiryDateBeforeAndStatus(LocalDate date, CardStatus status, Pageable pageable);

    /**
     * Cards with no activity (no customer FK and still ACTIVE) — for
     * anonymous card management.
     */
    @Query("SELECT sc FROM SmartCard sc WHERE sc.customer IS NULL AND sc.status = 'ACTIVE'")
    Page<SmartCard> findActiveAnonymousCards(Pageable pageable);

    /**
     * Cards whose balance has dropped below a minimum threshold.
     */
    @Query("SELECT sc FROM SmartCard sc WHERE sc.balance < :threshold AND sc.status = 'ACTIVE'")
    Page<SmartCard> findCardsWithLowBalance(@Param("threshold") java.math.BigDecimal threshold,
                                             Pageable pageable);
}
