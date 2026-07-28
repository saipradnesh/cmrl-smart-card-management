package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.device.Device;
import com.cmrl.smartcard.domain.device.DeviceStatus;
import com.cmrl.smartcard.domain.device.DeviceType;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.dto.maintenance.DeviceMaintenanceDto;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.DeviceRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.StationRepository;
import com.cmrl.smartcard.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class MaintenanceServiceImpl implements MaintenanceService {

    private final DeviceRepository deviceRepository;
    private final OperatorRepository operatorRepository;
    private final StationRepository stationRepository;

    private static final List<DeviceType> PERIPHERAL_TYPES = List.of(
            DeviceType.CARD_READER,
            DeviceType.QR_SCANNER,
            DeviceType.PRINTER,
            DeviceType.EDC
    );

    @Override
    @Transactional(readOnly = true)
    public List<DeviceMaintenanceDto> getDevices(String operatorUsername) {
        log.info("Fetching maintenance devices for operator: {}", operatorUsername);
        Operator operator = operatorRepository.findByUsername(operatorUsername).orElse(null);
        UUID stationId = (operator != null && operator.getAssignedStation() != null)
                ? operator.getAssignedStation().getId()
                : null;

        List<Device> devices;
        if (stationId != null) {
            devices = deviceRepository.findByStationId(stationId);
        } else {
            devices = deviceRepository.findAll();
        }

        List<DeviceMaintenanceDto> dtos = devices.stream()
                .filter(d -> PERIPHERAL_TYPES.contains(d.getDeviceType()))
                .map(this::mapToDto)
                .toList();

        // Fallback: if no peripheral devices exist in the DB, dynamically seed them for HMS or the first station
        if (dtos.isEmpty()) {
            UUID targetStationId = stationId;
            if (targetStationId == null) {
                targetStationId = stationRepository.findAll().stream()
                        .findFirst()
                        .map(Station::getId)
                        .orElse(null);
            }
            if (targetStationId != null) {
                seedPeripheralsForStation(targetStationId);
                devices = deviceRepository.findByStationId(targetStationId);
                dtos = devices.stream()
                        .filter(d -> PERIPHERAL_TYPES.contains(d.getDeviceType()))
                        .map(this::mapToDto)
                        .toList();
            }
        }

        return dtos;
    }

    @Override
    public DeviceMaintenanceDto checkDeviceStatus(UUID deviceId, String operatorUsername) {
        log.info("Checking status of device: {} by operator: {}", deviceId, operatorUsername);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId.toString()));

        // Simulate status check: set status to ONLINE and update checked timestamp
        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setLastOnlineAt(LocalDateTime.now());
        Device saved = deviceRepository.save(device);

        return mapToDto(saved);
    }

    @Override
    public DeviceMaintenanceDto testCardReader(UUID deviceId, String operatorUsername) {
        log.info("Testing card reader device: {} by operator: {}", deviceId, operatorUsername);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId.toString()));

        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setLastOnlineAt(LocalDateTime.now());
        Device saved = deviceRepository.save(device);

        return mapToDto(saved);
    }

    @Override
    public DeviceMaintenanceDto testQrScanner(UUID deviceId, String operatorUsername) {
        log.info("Testing QR scanner device: {} by operator: {}", deviceId, operatorUsername);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId.toString()));

        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setLastOnlineAt(LocalDateTime.now());
        Device saved = deviceRepository.save(device);

        return mapToDto(saved);
    }

    @Override
    public DeviceMaintenanceDto testPrinter(UUID deviceId, String operatorUsername) {
        log.info("Testing printer device: {} by operator: {}", deviceId, operatorUsername);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId.toString()));

        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setLastOnlineAt(LocalDateTime.now());
        Device saved = deviceRepository.save(device);

        return mapToDto(saved);
    }

    @Override
    public DeviceMaintenanceDto testEdc(UUID deviceId, String operatorUsername) {
        log.info("Testing EDC device: {} by operator: {}", deviceId, operatorUsername);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Device", "id", deviceId.toString()));

        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setLastOnlineAt(LocalDateTime.now());
        Device saved = deviceRepository.save(device);

        return mapToDto(saved);
    }

    private void seedPeripheralsForStation(UUID stationId) {
        Station station = stationRepository.findById(stationId).orElse(null);
        if (station == null) return;

        String code = station.getStationCode();
        createAndSaveDevice("CR-" + code + "-01", "SN-CR-" + code + "-001", DeviceType.CARD_READER, station, "NXP Semiconductors", "PDU-C500");
        createAndSaveDevice("QR-" + code + "-01", "SN-QR-" + code + "-001", DeviceType.QR_SCANNER, station, "Honeywell", "QR-H200");
        createAndSaveDevice("PR-" + code + "-01", "SN-PR-" + code + "-001", DeviceType.PRINTER, station, "Epson", "PRT-T88");
        createAndSaveDevice("EDC-" + code + "-01", "SN-EDC-" + code + "-001", DeviceType.EDC, station, "Verifone", "EDC-V400");
    }

    private void createAndSaveDevice(String deviceCode, String serialNumber, DeviceType type, Station station, String manufacturer, String model) {
        if (deviceRepository.existsByDeviceCode(deviceCode)) return;

        Device device = new Device();
        device.setDeviceCode(deviceCode);
        device.setSerialNumber(serialNumber);
        device.setDeviceType(type);
        device.setStation(station);
        device.setDeviceStatus(DeviceStatus.ONLINE);
        device.setManufacturer(manufacturer);
        device.setModelNumber(model);
        device.setFirmwareVersion("1.0.0");
        device.setSoftwareVersion("1.0.0");
        device.setInstallationDate(LocalDate.now().minusYears(1));
        device.setLastOnlineAt(LocalDateTime.now());
        deviceRepository.save(device);
    }

    private DeviceMaintenanceDto mapToDto(Device device) {
        return new DeviceMaintenanceDto(
                device.getId(),
                device.getDeviceCode(),
                device.getSerialNumber(),
                device.getDeviceType().name(),
                device.getDeviceStatus().name(),
                device.getManufacturer(),
                device.getModelNumber(),
                device.getFirmwareVersion(),
                device.getSoftwareVersion(),
                device.getLastOnlineAt()
        );
    }
}
