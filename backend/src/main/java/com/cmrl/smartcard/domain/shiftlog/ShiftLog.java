package com.cmrl.smartcard.domain.shiftlog;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.device.Device;
import com.cmrl.smartcard.domain.operator.Operator;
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
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Records an operator's duty shift at a CMRL station.
 *
 * <p>A shift log captures the start and end of a duty session,
 * the device (TOM terminal) used, summary totals for the shift,
 * and opening/closing cash balances for reconciliation.</p>
 */
@Entity
@Table(
    name = "shift_logs",
    indexes = {
        @Index(name = "idx_shift_logs_operator_id",  columnList = "operator_id"),
        @Index(name = "idx_shift_logs_station_id",   columnList = "station_id"),
        @Index(name = "idx_shift_logs_device_id",    columnList = "device_id"),
        @Index(name = "idx_shift_logs_shift_start",  columnList = "shift_start DESC"),
        @Index(name = "idx_shift_logs_status",       columnList = "shift_status")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"operator", "station", "device"})
public class ShiftLog extends BaseEntity {

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operator_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_shift_logs_operator"))
    private Operator operator;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "station_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_shift_logs_station"))
    private Station station;

    /** The TOM terminal used during this shift. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id",
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_shift_logs_device"))
    private Device device;

    @NotNull
    @Column(name = "shift_start", nullable = false)
    private LocalDateTime shiftStart;

    @Column(name = "shift_end")
    private LocalDateTime shiftEnd;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "shift_status", nullable = false, length = 20)
    private ShiftStatus shiftStatus = ShiftStatus.OPEN;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "shift_type", nullable = false, length = 20)
    private ShiftType shiftType;

    // ── Financial Summary ────────────────────────────────────

    /** Cash in drawer at the start of the shift. */
    @NotNull
    @Digits(integer = 10, fraction = 2)
    @PositiveOrZero
    @Column(name = "opening_cash", nullable = false, precision = 12, scale = 2)
    private BigDecimal openingCash = BigDecimal.ZERO;

    /** Cash in drawer at the end of the shift (filled on close). */
    @Digits(integer = 10, fraction = 2)
    @PositiveOrZero
    @Column(name = "closing_cash", precision = 12, scale = 2)
    private BigDecimal closingCash;

    /** Total cash collected via CASH payment mode during this shift. */
    @Digits(integer = 10, fraction = 2)
    @PositiveOrZero
    @Column(name = "total_cash_collected", precision = 12, scale = 2)
    private BigDecimal totalCashCollected = BigDecimal.ZERO;

    /** Total digital payments collected during this shift. */
    @Digits(integer = 10, fraction = 2)
    @PositiveOrZero
    @Column(name = "total_digital_collected", precision = 12, scale = 2)
    private BigDecimal totalDigitalCollected = BigDecimal.ZERO;

    /** Total number of transactions processed during this shift. */
    @PositiveOrZero
    @Column(name = "total_transactions", nullable = false)
    private Integer totalTransactions = 0;

    /** Total number of cards issued during this shift. */
    @PositiveOrZero
    @Column(name = "cards_issued", nullable = false)
    private Integer cardsIssued = 0;

    /** Total number of recharges processed during this shift. */
    @PositiveOrZero
    @Column(name = "recharges_done", nullable = false)
    private Integer rechargesDone = 0;

    /** Total number of card block operations during this shift. */
    @PositiveOrZero
    @Column(name = "blocks_done", nullable = false)
    private Integer blocksDone = 0;

    /** Total number of card replacements during this shift. */
    @PositiveOrZero
    @Column(name = "replacements_done", nullable = false)
    private Integer replacementsDone = 0;

    /** Total number of balance sync operations during this shift. */
    @PositiveOrZero
    @Column(name = "balance_syncs_done", nullable = false)
    private Integer balanceSyncsDone = 0;

    /** Total UPI / digital payment collections during this shift. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "total_upi_collected", precision = 12, scale = 2)
    private BigDecimal totalUpiCollected = BigDecimal.ZERO;

    /** Total card (debit/credit) payment collections during this shift. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "total_card_collected", precision = 12, scale = 2)
    private BigDecimal totalCardCollected = BigDecimal.ZERO;

    /** Grand total = cash + UPI + card. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "grand_total_collected", precision = 12, scale = 2)
    private BigDecimal grandTotalCollected = BigDecimal.ZERO;

    // ── Cash reconciliation ───────────────────────────────────

    /** Expected cash = opening_cash + total_cash_collected. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "expected_cash", precision = 12, scale = 2)
    private BigDecimal expectedCash;

    /** Actual cash physically counted by the operator at EOS. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "actual_cash", precision = 12, scale = 2)
    private BigDecimal actualCash;

    /** Difference = actualCash - expectedCash. Positive = surplus, negative = shortage. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "cash_difference", precision = 12, scale = 2)
    private BigDecimal cashDifference;

    @Size(max = 1000)
    @Column(name = "reconciliation_remarks", length = 1000)
    private String reconciliationRemarks;

    /** Timestamp when the EOS report was generated. */
    @Column(name = "report_generated_at")
    private LocalDateTime reportGeneratedAt;

    /** Supervisor who closed/signed off the shift. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_id",
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_shift_logs_closed_by"))
    private Operator closedBy;
}
