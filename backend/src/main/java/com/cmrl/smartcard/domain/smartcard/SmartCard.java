package com.cmrl.smartcard.domain.smartcard;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.transaction.Transaction;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Represents a CMRL Smart Card (stored-value transit card).
 *
 * <p>Each card is optionally linked to a registered {@link Customer}.
 * Unregistered cards (anonymous) have no customer association.</p>
 */
@Entity
@Table(
    name = "smart_cards",
    uniqueConstraints = @UniqueConstraint(name = "uq_smart_cards_number", columnNames = "card_number"),
    indexes = {
        @Index(name = "idx_smart_cards_status",    columnList = "status"),
        @Index(name = "idx_smart_cards_card_type", columnList = "card_type"),
        @Index(name = "idx_smart_cards_customer",  columnList = "customer_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"transactions", "customer"})
public class SmartCard extends BaseEntity {

    @NotBlank
    @Size(max = 20)
    @Column(name = "card_number", nullable = false, length = 20)
    private String cardNumber;

    /** The registered owner. Null for anonymous / unregistered cards. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", foreignKey = @jakarta.persistence.ForeignKey(name = "fk_smart_cards_customer"))
    private Customer customer;

    @NotBlank
    @Size(max = 150)
    @Column(name = "holder_name", nullable = false, length = 150)
    private String holderName;

    @NotNull
    @DecimalMin(value = "0.00", message = "Balance cannot be negative")
    @Digits(integer = 8, fraction = 2)
    @Column(name = "balance", nullable = false, precision = 10, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private CardStatus status;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "card_type", nullable = false, length = 30)
    private CardType cardType;

    @NotNull
    @PastOrPresent
    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @NotNull
    @FutureOrPresent
    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    @Column(name = "mobile_number", length = 15)
    private String mobileNumber;

    @Size(max = 150)
    @Column(name = "email", length = 150)
    private String email;

    /** Running count of trips taken on this card. */
    @Column(name = "trip_count", nullable = false)
    private Long tripCount = 0L;

    /** Total lifetime amount recharged to this card. */
    @Digits(integer = 10, fraction = 2)
    @Column(name = "total_recharged", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalRecharged = BigDecimal.ZERO;

    /**
     * Host (server-side) balance representing QR payments collected but not yet
     * written to the physical chip. Synchronised to chip during Balance Sync operation.
     */
    @Digits(integer = 8, fraction = 2)
    @Column(name = "host_balance", nullable = false, precision = 10, scale = 2)
    private BigDecimal hostBalance = BigDecimal.ZERO;

    // ── Relationships ────────────────────────────────────────

    /** All transactions performed on this card. */
    @OneToMany(mappedBy = "smartCard", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Transaction> transactions = new ArrayList<>();
}
