package com.cmrl.smartcard.domain.payment;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Records a payment collected at a TOM station for smart card recharge
 * or new card issuance.
 *
 * <p>A payment may be cash, UPI, card, or other digital modes.
 * It is always associated with a {@link SmartCard} and the {@link Operator}
 * who collected it at a specific {@link Station}.</p>
 */
@Entity
@Table(
    name = "payments",
    uniqueConstraints = @UniqueConstraint(name = "uq_payments_reference", columnNames = "payment_reference"),
    indexes = {
        @Index(name = "idx_payments_smart_card_id", columnList = "smart_card_id"),
        @Index(name = "idx_payments_operator_id",   columnList = "operator_id"),
        @Index(name = "idx_payments_station_id",    columnList = "station_id"),
        @Index(name = "idx_payments_payment_time",  columnList = "payment_time DESC"),
        @Index(name = "idx_payments_mode",          columnList = "payment_mode"),
        @Index(name = "idx_payments_status",        columnList = "payment_status")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"smartCard", "operator", "station"})
public class Payment extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "smart_card_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_payments_smart_card"))
    private SmartCard smartCard;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operator_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_payments_operator"))
    private Operator operator;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "station_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_payments_station"))
    private Station station;

    @NotNull
    @DecimalMin(value = "0.01", message = "Payment amount must be positive")
    @Digits(integer = 8, fraction = 2)
    @Column(name = "amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_mode", nullable = false, length = 20)
    private PaymentMode paymentMode;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentStatus paymentStatus;

    @NotNull
    @Column(name = "payment_time", nullable = false)
    private LocalDateTime paymentTime;

    @Size(max = 100)
    @Column(name = "payment_reference", length = 100)
    private String paymentReference;

    /** External gateway transaction ID for digital payments. */
    @Size(max = 100)
    @Column(name = "gateway_transaction_id", length = 100)
    private String gatewayTransactionId;

    /** Amount of cash tendered by the customer (for CASH payments). */
    @Digits(integer = 8, fraction = 2)
    @Column(name = "tendered_amount", precision = 10, scale = 2)
    private BigDecimal tenderedAmount;

    /** Change returned to the customer (for CASH payments). */
    @Digits(integer = 8, fraction = 2)
    @Column(name = "change_amount", precision = 10, scale = 2)
    private BigDecimal changeAmount;

    @Size(max = 500)
    @Column(name = "remarks", length = 500)
    private String remarks;
}
