package com.cmrl.smartcard.domain.transaction;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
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
 * Records every financial and operational transaction performed on a Smart Card
 * at a CMRL station.
 *
 * <p>Each transaction is performed by a specific {@link Operator} at a {@link Station}
 * and may generate a {@link Receipt}.</p>
 */
@Entity
@Table(
    name = "transactions",
    uniqueConstraints = @UniqueConstraint(name = "uq_transactions_reference", columnNames = "reference_number"),
    indexes = {
        @Index(name = "idx_transactions_smart_card_id",    columnList = "smart_card_id"),
        @Index(name = "idx_transactions_operator_id",      columnList = "operator_id"),
        @Index(name = "idx_transactions_station_id",       columnList = "station_id"),
        @Index(name = "idx_transactions_transaction_time", columnList = "transaction_time DESC"),
        @Index(name = "idx_transactions_type",             columnList = "transaction_type")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"smartCard", "operator", "station", "receipt"})
public class Transaction extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "smart_card_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_transactions_smart_card"))
    private SmartCard smartCard;

    /** The operator who performed this transaction. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operator_id",
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_transactions_operator"))
    private Operator operator;

    /** The station where this transaction was performed. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "station_id",
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_transactions_station"))
    private Station station;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 30)
    private TransactionType transactionType;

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

    @Size(max = 50)
    @Column(name = "reference_number", length = 50)
    private String referenceNumber;

    @NotNull
    @Column(name = "transaction_time", nullable = false)
    private LocalDateTime transactionTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_status", nullable = false, length = 20)
    private TransactionStatus transactionStatus = TransactionStatus.SUCCESS;

    @Size(max = 500)
    @Column(name = "remarks", length = 500)
    private String remarks;

    /** Receipt generated for this transaction, if any. */
    @OneToOne(mappedBy = "transaction", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Receipt receipt;
}
