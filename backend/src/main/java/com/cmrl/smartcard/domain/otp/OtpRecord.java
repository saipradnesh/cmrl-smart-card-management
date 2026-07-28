package com.cmrl.smartcard.domain.otp;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Stores a one-time password generated for the card-block workflow.
 *
 * <p>An OTP is:
 * <ul>
 *   <li>Linked to a specific customer and smart card.</li>
 *   <li>Valid for {@value #OTP_TTL_MINUTES} minutes from {@code createdAt}.</li>
 *   <li>Single-use — marked USED once verified successfully.</li>
 *   <li>EXPIRED status is set lazily on failed verification.</li>
 * </ul>
 * </p>
 */
@Entity
@Table(
    name = "otp_records",
    indexes = {
        @Index(name = "idx_otp_customer_id",  columnList = "customer_id"),
        @Index(name = "idx_otp_card_id",      columnList = "smart_card_id"),
        @Index(name = "idx_otp_expires_at",   columnList = "expires_at"),
        @Index(name = "idx_otp_status",       columnList = "status")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class OtpRecord extends BaseEntity {

    public static final int OTP_TTL_MINUTES = 5;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_otp_customer"))
    private Customer customer;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "smart_card_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_otp_smart_card"))
    private SmartCard smartCard;

    /** The 6-digit OTP value (plain text in DB for demo; hash in production). */
    @NotBlank
    @Column(name = "otp_code", nullable = false, length = 6)
    private String otpCode;

    @NotNull
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private OtpStatus status = OtpStatus.PENDING;

    /** Mobile number the OTP was "sent" to (for audit). */
    @Column(name = "sent_to_mobile", length = 15)
    private String sentToMobile;

    /** Number of verification attempts made against this OTP. */
    @Column(name = "attempt_count", nullable = false)
    private Integer attemptCount = 0;
}
