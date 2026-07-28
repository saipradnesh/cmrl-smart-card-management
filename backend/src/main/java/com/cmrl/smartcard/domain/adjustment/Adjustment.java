package com.cmrl.smartcard.domain.adjustment;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.operator.Operator;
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
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Records a manual balance adjustment made to a Smart Card.
 *
 * <p>Adjustments are performed by authorised supervisors to correct errors,
 * apply concessions, or process refunds that cannot follow the normal
 * transaction flow. Every adjustment requires an authorising operator
 * and a mandatory reason.</p>
 */
@Entity
@Table(
    name = "adjustments",
    indexes = {
        @Index(name = "idx_adjustments_smart_card_id", columnList = "smart_card_id"),
        @Index(name = "idx_adjustments_operator_id",   columnList = "operator_id"),
        @Index(name = "idx_adjustments_type",          columnList = "adjustment_type"),
        @Index(name = "idx_adjustments_time",          columnList = "adjustment_time DESC")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"smartCard", "operator", "authorisedBy"})
public class Adjustment extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "smart_card_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_adjustments_smart_card"))
    private SmartCard smartCard;

    /** Operator who initiated the adjustment. */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operator_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_adjustments_operator"))
    private Operator operator;

    /** Supervisor who authorised the adjustment (may be same as operator for supervisors). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "authorised_by_id",
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_adjustments_authorised_by"))
    private Operator authorisedBy;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "adjustment_type", nullable = false, length = 30)
    private AdjustmentType adjustmentType;

    /**
     * The adjustment amount. Positive values credit the card;
     * negative values debit it.
     */
    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "balance_before", nullable = false, precision = 10, scale = 2)
    private BigDecimal balanceBefore;

    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "balance_after", nullable = false, precision = 10, scale = 2)
    private BigDecimal balanceAfter;

    @NotNull
    @Column(name = "adjustment_time", nullable = false)
    private LocalDateTime adjustmentTime;

    @NotBlank
    @Size(max = 1000)
    @Column(name = "reason", nullable = false, length = 1000)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private AdjustmentStatus status = AdjustmentStatus.APPROVED;

    /** Reference to a support ticket or complaint number, if applicable. */
    @Size(max = 50)
    @Column(name = "reference_ticket", length = 50)
    private String referenceTicket;
}
