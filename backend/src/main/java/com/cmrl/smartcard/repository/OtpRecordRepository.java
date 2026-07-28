package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.otp.OtpRecord;
import com.cmrl.smartcard.domain.otp.OtpStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link OtpRecord} persistence operations.
 */
@Repository
public interface OtpRecordRepository extends JpaRepository<OtpRecord, UUID> {

    /** Latest PENDING OTP for a specific card. */
    Optional<OtpRecord> findTopBySmartCardIdAndStatusOrderByCreatedAtDesc(
            UUID smartCardId, OtpStatus status);

    /** Count PENDING OTPs for a card (to prevent spamming). */
    long countBySmartCardIdAndStatus(UUID smartCardId, OtpStatus status);

    /** Expire all PENDING OTPs past their TTL. */
    @Modifying
    @Query("""
            UPDATE OtpRecord o
               SET o.status = 'EXPIRED'
             WHERE o.status = 'PENDING'
               AND o.expiresAt < :now
            """)
    int expireStaleOtps(@Param("now") LocalDateTime now);
}
