package com.cmrl.smartcard.domain.station;

import com.cmrl.smartcard.domain.common.BaseEntity;
import com.cmrl.smartcard.domain.device.Device;
import com.cmrl.smartcard.domain.operator.Operator;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a CMRL metro station.
 *
 * <p>A station has many operators assigned to it, many devices installed at it,
 * and many shift logs recorded against it.</p>
 */
@Entity
@Table(
    name = "stations",
    uniqueConstraints = @UniqueConstraint(name = "uq_stations_code", columnNames = "station_code")
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = {"operators", "devices"})
public class Station extends BaseEntity {

    @NotBlank
    @Size(max = 10)
    @Column(name = "station_code", nullable = false, length = 10)
    private String stationCode;

    @NotBlank
    @Size(max = 150)
    @Column(name = "station_name", nullable = false, length = 150)
    private String stationName;

    @Size(max = 150)
    @Column(name = "station_name_tamil", length = 150)
    private String stationNameTamil;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "line", nullable = false, length = 20)
    private MetroLine line;

    @NotNull
    @Positive
    @Column(name = "sequence_number", nullable = false)
    private Integer sequenceNumber;

    @NotNull
    @Column(name = "is_interchange", nullable = false)
    private Boolean isInterchange = Boolean.FALSE;

    @Size(max = 5)
    @Column(name = "zone", length = 5)
    private String zone;

    @Column(name = "platform_count")
    private Integer platformCount;

    @Column(name = "has_parking", nullable = false)
    private Boolean hasParking = Boolean.FALSE;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = Boolean.TRUE;

    // ── Relationships ────────────────────────────────────────

    /** Operators assigned to this station. */
    @OneToMany(mappedBy = "assignedStation")
    private List<Operator> operators = new ArrayList<>();

    /** TOM devices installed at this station. */
    @OneToMany(mappedBy = "station")
    private List<Device> devices = new ArrayList<>();
}
