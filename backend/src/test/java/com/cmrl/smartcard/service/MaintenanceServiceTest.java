package com.cmrl.smartcard.service;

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
import com.cmrl.smartcard.service.impl.MaintenanceServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("MaintenanceService")
class MaintenanceServiceTest {

    @Mock DeviceRepository deviceRepository;
    @Mock OperatorRepository operatorRepository;
    @Mock StationRepository stationRepository;

    @InjectMocks MaintenanceServiceImpl maintenanceService;

    private Operator testOperator;
    private Station testStation;
    private Device testCardReader;

    @BeforeEach
    void setUp() {
        testStation = new Station();
        testStation.setId(UUID.randomUUID());
        testStation.setStationCode("HMS");
        testStation.setStationName("High Court");

        testOperator = new Operator();
        testOperator.setId(UUID.randomUUID());
        testOperator.setUsername("supervisor");
        testOperator.setAssignedStation(testStation);

        testCardReader = new Device();
        testCardReader.setId(UUID.randomUUID());
        testCardReader.setDeviceCode("CR-HMS-01");
        testCardReader.setSerialNumber("SN-CR-HMS-001");
        testCardReader.setDeviceType(DeviceType.CARD_READER);
        testCardReader.setStation(testStation);
        testCardReader.setDeviceStatus(DeviceStatus.ONLINE);
        testCardReader.setManufacturer("NXP Semiconductors");
        testCardReader.setModelNumber("PDU-C500");
        testCardReader.setFirmwareVersion("1.0.0");
        testCardReader.setSoftwareVersion("1.0.0");
        testCardReader.setLastOnlineAt(LocalDateTime.now().minusDays(1));
    }

    @Test
    @DisplayName("Should retrieve devices for station")
    void shouldRetrieveDevicesForStation() {
        when(operatorRepository.findByUsername("supervisor")).thenReturn(Optional.of(testOperator));
        when(deviceRepository.findByStationId(testStation.getId())).thenReturn(List.of(testCardReader));

        List<DeviceMaintenanceDto> devices = maintenanceService.getDevices("supervisor");

        assertThat(devices).hasSize(1);
        assertThat(devices.get(0).deviceCode()).isEqualTo("CR-HMS-01");
        assertThat(devices.get(0).deviceType()).isEqualTo("CARD_READER");
    }

    @Test
    @DisplayName("Should seed default devices if none configured")
    void shouldSeedDefaultDevicesIfNoneConfigured() {
        when(operatorRepository.findByUsername("supervisor")).thenReturn(Optional.of(testOperator));
        when(deviceRepository.findByStationId(testStation.getId())).thenReturn(Collections.emptyList());
        when(stationRepository.findById(testStation.getId())).thenReturn(Optional.of(testStation));

        // Stub repository to return seeded device on second call
        when(deviceRepository.existsByDeviceCode(any())).thenReturn(false);

        List<DeviceMaintenanceDto> devices = maintenanceService.getDevices("supervisor");
        // Verify that seed device creations were triggered
        verify(deviceRepository).existsByDeviceCode("CR-HMS-01");
    }

    @Test
    @DisplayName("Should perform status check on device")
    void shouldPerformStatusCheckOnDevice() {
        UUID deviceId = testCardReader.getId();
        when(deviceRepository.findById(deviceId)).thenReturn(Optional.of(testCardReader));
        when(deviceRepository.save(any(Device.class))).thenAnswer(invocation -> invocation.getArgument(0));

        DeviceMaintenanceDto result = maintenanceService.checkDeviceStatus(deviceId, "supervisor");

        assertThat(result.deviceStatus()).isEqualTo("ONLINE");
        assertThat(result.lastOnlineAt()).isAfter(LocalDateTime.now().minusMinutes(1));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when checking status of invalid device")
    void shouldThrowNotFoundForInvalidDevice() {
        UUID invalidId = UUID.randomUUID();
        when(deviceRepository.findById(invalidId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> maintenanceService.checkDeviceStatus(invalidId, "supervisor"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
