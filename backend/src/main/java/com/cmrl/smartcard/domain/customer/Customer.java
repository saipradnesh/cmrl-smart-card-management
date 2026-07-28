package com.cmrl.smartcard.domain.customer;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Represents a registered CMRL Smart Card holder (customer).
 *
 * <p>A customer can own multiple smart cards — e.g. a corporate customer
 * may hold several cards, or a card may be replaced resulting in a new card
 * linked to the same customer profile.</p>
 */
@Entity
@Table(
    name = "customers",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_customers_mobile", columnNames = "mobile_number"),
        @UniqueConstraint(name = "uq_customers_email",  columnNames = "email"),
        @UniqueConstraint(name = "uq_customers_id_number", columnNames = "id_number")
    },
    indexes = {
        @Index(name = "idx_customers_name",    columnList = "last_name, first_name"),
        @Index(name = "idx_customers_id_type", columnList = "id_type")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = "smartCards")
public class Customer extends BaseEntity {

    @NotBlank
    @Size(max = 80)
    @Column(name = "first_name", nullable = false, length = 80)
    private String firstName;

    @Size(max = 80)
    @Column(name = "last_name", length = 80)
    private String lastName;

    @NotNull
    @Past
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "gender", nullable = false, length = 10)
    private Gender gender;

    @NotBlank
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian mobile number")
    @Column(name = "mobile_number", nullable = false, length = 15)
    private String mobileNumber;

    @Email
    @Size(max = 150)
    @Column(name = "email", length = 150)
    private String email;

    @Size(max = 500)
    @Column(name = "address", length = 500)
    private String address;

    @Size(max = 6)
    @Column(name = "pincode", length = 6)
    private String pincode;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "id_type", nullable = false, length = 20)
    private IdType idType;

    @NotBlank
    @Size(max = 50)
    @Column(name = "id_number", nullable = false, length = 50)
    private String idNumber;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "customer_category", nullable = false, length = 30)
    private CustomerCategory customerCategory;

    @NotNull
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = Boolean.TRUE;

    @Column(name = "kyc_verified", nullable = false)
    private Boolean kycVerified = Boolean.FALSE;

    @Column(name = "kyc_verified_at")
    private java.time.LocalDateTime kycVerifiedAt;

    // ── Relationships ────────────────────────────────────────

    /** All smart cards owned by this customer. */
    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = false)
    private List<SmartCard> smartCards = new ArrayList<>();
}
