package com.cmrl.smartcard.domain.operator;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.shiftlog.ShiftLog;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

/**
 * A station operator (TOM operator) who manages smart card operations at a CMRL station.
 *
 * <p>An operator belongs to one station and can have multiple shift log records.</p>
 */
@Entity
@Table(
    name = "operators",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_operators_employee_id", columnNames = "employee_id"),
        @UniqueConstraint(name = "uq_operators_username",    columnNames = "username")
    },
    indexes = @Index(name = "idx_operators_role", columnList = "role")
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"shiftLogs"})
public class Operator extends BaseEntity {

    @NotBlank
    @Size(max = 20)
    @Column(name = "employee_id", nullable = false, length = 20)
    private String employeeId;

    @NotBlank
    @Size(max = 50)
    @Column(name = "username", nullable = false, length = 50)
    private String username;

    @NotBlank
    @Size(max = 255)
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @NotBlank
    @Size(max = 150)
    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 30)
    private OperatorRole role;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_station_id", foreignKey = @jakarta.persistence.ForeignKey(name = "fk_operators_station"))
    private Station assignedStation;

    @NotNull
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = Boolean.TRUE;

    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian mobile number")
    @Column(name = "mobile_number", length = 15)
    private String mobileNumber;

    @Size(max = 150)
    @Column(name = "email", length = 150)
    private String email;

    // ── Relationships ────────────────────────────────────────

    /** Shift log history for this operator. */
    @OneToMany(mappedBy = "operator", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ShiftLog> shiftLogs = new ArrayList<>();
}
