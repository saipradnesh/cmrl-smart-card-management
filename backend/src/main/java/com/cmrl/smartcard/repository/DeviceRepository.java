package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.device.Device;
import com.cmrl.smartcard.domain.device.DeviceStatus;
import com.cmrl.smartcard.domain.device.DeviceType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Device} persistence operations.
 */
@Repository
public interface DeviceRepository extends JpaRepository<Device, UUID> {

    Optional<Device> findBySerialNumber(String serialNumber);

    Optional<Device> findByDeviceCode(String deviceCode);

    boolean existsBySerialNumber(String serialNumber);

    boolean existsByDeviceCode(String deviceCode);

    List<Device> findByStationId(UUID stationId);

    List<Device> findByStationIdAndDeviceStatus(UUID stationId, DeviceStatus status);

    List<Device> findByDeviceTypeAndDeviceStatus(DeviceType type, DeviceStatus status);

    Page<Device> findByDeviceStatus(DeviceStatus status, Pageable pageable);

    /** Devices due for maintenance on or before the given date. */
    @Query("SELECT d FROM Device d WHERE d.nextMaintenanceDue <= :dueDate AND d.deviceStatus != 'DECOMMISSIONED'")
    List<Device> findDevicesDueForMaintenance(@Param("dueDate") LocalDate dueDate);

    /** All TOM terminals across the network that are currently online. */
    @Query("SELECT d FROM Device d WHERE d.deviceType = 'TOM' AND d.deviceStatus = 'ONLINE' ORDER BY d.station.stationCode")
    List<Device> findAllOnlineTomDevices();
}
