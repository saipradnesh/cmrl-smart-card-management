package com.cmrl.smartcard.domain.receipt;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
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
 * A receipt issued to a customer for a completed Smart Card transaction.
 *
 * <p>A receipt has a strict 1-to-1 relationship with a {@link Transaction}.
 * It stores a snapshot of all printable/displayable information at the
 * time the transaction was completed so that even if related records change,
 * the receipt remains immutable and auditable.</p>
 */
@Entity
@Table(
    name = "receipts",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_receipts_receipt_number",   columnNames = "receipt_number"),
        @UniqueConstraint(name = "uq_receipts_transaction_id",   columnNames = "transaction_id")
    },
    indexes = {
        @Index(name = "idx_receipts_station_id",    columnList = "station_id"),
        @Index(name = "idx_receipts_operator_id",   columnList = "operator_id"),
        @Index(name = "idx_receipts_issued_at",     columnList = "issued_at DESC"),
        @Index(name = "idx_receipts_receipt_type",  columnList = "receipt_type")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"transaction", "operator", "station"})
public class Receipt extends BaseEntity {

    /** The transaction this receipt was issued for. */
    @NotNull
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "transaction_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_receipts_transaction"))
    private Transaction transaction;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operator_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_receipts_operator"))
    private Operator operator;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "station_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_receipts_station"))
    private Station station;

    /** Unique human-readable receipt number, e.g. RCP-2024-00001234. */
    @NotBlank
    @Size(max = 30)
    @Column(name = "receipt_number", nullable = false, length = 30)
    private String receiptNumber;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "receipt_type", nullable = false, length = 30)
    private ReceiptType receiptType;

    @NotNull
    @Column(name = "issued_at", nullable = false)
    private LocalDateTime issuedAt;

    // ── Snapshot fields (denormalised for immutable audit) ───

    /** Card number at time of transaction. */
    @NotBlank
    @Size(max = 20)
    @Column(name = "card_number", nullable = false, length = 20)
    private String cardNumber;

    /** Holder name at time of transaction. */
    @NotBlank
    @Size(max = 150)
    @Column(name = "holder_name", nullable = false, length = 150)
    private String holderName;

    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "transaction_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal transactionAmount;

    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "balance_before", nullable = false, precision = 10, scale = 2)
    private BigDecimal balanceBefore;

    @NotNull
    @Digits(integer = 8, fraction = 2)
    @Column(name = "balance_after", nullable = false, precision = 10, scale = 2)
    private BigDecimal balanceAfter;

    /** Station name at time of transaction. */
    @NotBlank
    @Size(max = 150)
    @Column(name = "station_name", nullable = false, length = 150)
    private String stationName;

    /** Operator name at time of transaction. */
    @NotBlank
    @Size(max = 150)
    @Column(name = "operator_name", nullable = false, length = 150)
    private String operatorName;

    @Enumerated(EnumType.STRING)
    @Column(name = "print_status", nullable = false, length = 20)
    private PrintStatus printStatus = PrintStatus.NOT_PRINTED;

    @Column(name = "printed_at")
    private LocalDateTime printedAt;

    @Column(name = "reprint_count", nullable = false)
    private Integer reprintCount = 0;
}
