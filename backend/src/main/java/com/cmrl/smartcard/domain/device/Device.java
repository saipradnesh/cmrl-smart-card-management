package com.cmrl.smartcard.domain.device;

import com.cmrl.smartcard.domain.common.BaseEntity;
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
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Represents a physical TOM (Ticket Office Machine) or other smart card
 * processing device installed at a CMRL station.
 *
 * <p>Devices are tracked for maintenance, uptime monitoring, and for
 * associating transactions with specific hardware terminals.</p>
 */
@Entity
@Table(
    name = "devices",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_devices_serial_number", columnNames = "serial_number"),
        @UniqueConstraint(name = "uq_devices_device_code",   columnNames = "device_code")
    },
    indexes = {
        @Index(name = "idx_devices_station_id", columnList = "station_id"),
        @Index(name = "idx_devices_type",       columnList = "device_type"),
        @Index(name = "idx_devices_status",     columnList = "device_status")
    }
)
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = "station")
public class Device extends BaseEntity {

    @NotBlank
    @Size(max = 30)
    @Column(name = "device_code", nullable = false, length = 30)
    private String deviceCode;

    @NotBlank
    @Size(max = 100)
    @Column(name = "serial_number", nullable = false, length = 100)
    private String serialNumber;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "device_type", nullable = false, length = 30)
    private DeviceType deviceType;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "station_id", nullable = false,
                foreignKey = @jakarta.persistence.ForeignKey(name = "fk_devices_station"))
    private Station station;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "device_status", nullable = false, length = 20)
    private DeviceStatus deviceStatus;

    @NotBlank
    @Size(max = 100)
    @Column(name = "manufacturer", nullable = false, length = 100)
    private String manufacturer;

    @Size(max = 50)
    @Column(name = "model_number", length = 50)
    private String modelNumber;

    @Size(max = 20)
    @Column(name = "firmware_version", length = 20)
    private String firmwareVersion;

    @Size(max = 20)
    @Column(name = "software_version", length = 20)
    private String softwareVersion;

    @Column(name = "installation_date")
    private LocalDate installationDate;

    @Column(name = "last_maintenance_date")
    private LocalDate lastMaintenanceDate;

    @Column(name = "next_maintenance_due")
    private LocalDate nextMaintenanceDue;

    @Column(name = "last_online_at")
    private LocalDateTime lastOnlineAt;

    @Column(name = "location_description", length = 200)
    private String locationDescription;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;
}
