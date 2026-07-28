package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.shiftlog.ShiftLog;
import com.cmrl.smartcard.domain.shiftlog.ShiftStatus;
import com.cmrl.smartcard.domain.shiftlog.ShiftType;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.dto.shift.EosReportResponse;
import com.cmrl.smartcard.dto.shift.ShiftCloseRequest;
import com.cmrl.smartcard.dto.shift.ShiftCloseResponse;
import com.cmrl.smartcard.dto.shift.ShiftSummaryResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ShiftLogRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.ShiftServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ShiftService Tests")
class ShiftServiceTest {

    @Mock ShiftLogRepository shiftLogRepository;
    @Mock OperatorRepository operatorRepository;
    @Mock PaymentRepository paymentRepository;
    @Mock TransactionRepository transactionRepository;

    @InjectMocks ShiftServiceImpl shiftService;

    private Operator operator;
    private Station station;
    private ShiftLog openShift;

    @BeforeEach
    void setUp() throws Exception {
        station = new Station();
        setId(station, UUID.randomUUID());
        station.setStationCode("HMS");
        station.setStationName("High Court");

        operator = new Operator();
        setId(operator, UUID.randomUUID());
        operator.setUsername("operator1");
        operator.setFullName("Priya Rajan");
        operator.setEmployeeId("EMP123");
        operator.setAssignedStation(station);

        openShift = new ShiftLog();
        setId(openShift, UUID.randomUUID());
        openShift.setOperator(operator);
        openShift.setStation(station);
        openShift.setShiftStart(LocalDateTime.now().minusHours(4));
        openShift.setShiftStatus(ShiftStatus.OPEN);
        openShift.setShiftType(ShiftType.MORNING);
        openShift.setOpeningCash(new BigDecimal("1000.00"));
    }

    private void setId(Object entity, UUID id) throws Exception {
        Field field = entity.getClass().getSuperclass().getDeclaredField("id");
        field.setAccessible(true);
        field.set(entity, id);
    }

    @Nested
    @DisplayName("getCurrentShift Tests")
    class GetCurrentShift {
        @Test
        @DisplayName("Should return current open shift details")
        void shouldReturnCurrentShift() {
            when(operatorRepository.findByUsername("operator1")).thenReturn(Optional.of(operator));
            when(shiftLogRepository.findByOperatorIdAndShiftStatus(operator.getId(), ShiftStatus.OPEN))
                    .thenReturn(Optional.of(openShift));

            ShiftSummaryResponse response = shiftService.getCurrentShift("operator1");

            assertThat(response.shiftId()).isEqualTo(openShift.getId());
            assertThat(response.operatorName()).isEqualTo("Priya Rajan");
        }

        @Test
        @DisplayName("Should throw ResourceNotFoundException if operator not found")
        void shouldThrowIfOperatorNotFound() {
            when(operatorRepository.findByUsername("nonexistent")).thenReturn(Optional.empty());

            assertThatThrownBy(() -> shiftService.getCurrentShift("nonexistent"))
                    .isInstanceOf(ResourceNotFoundException.class);
        }
    }

    @Nested
    @DisplayName("getShiftSummary Tests")
    class GetShiftSummary {
        @Test
        @DisplayName("Should aggregate and return transaction and collection details")
        void shouldReturnShiftSummary() {
            when(operatorRepository.findByUsername("operator1")).thenReturn(Optional.of(operator));
            when(shiftLogRepository.findByOperatorIdAndShiftStatus(operator.getId(), ShiftStatus.OPEN))
                    .thenReturn(Optional.of(openShift));
            
            when(paymentRepository.sumByOperatorAndMode(any(), any(), any(), any())).thenReturn(new BigDecimal("500.00"));

            ShiftSummaryResponse response = shiftService.getShiftSummary("operator1");

            assertThat(response.expectedCash()).isEqualTo(new BigDecimal("1500.00")); // opening 1000 + cash 500
        }
    }

    @Nested
    @DisplayName("closeShift Tests")
    class CloseShift {
        @Test
        @DisplayName("Should successfully close shift without cash difference")
        void shouldCloseShiftNoDifference() {
            when(operatorRepository.findByUsername("operator1")).thenReturn(Optional.of(operator));
            when(shiftLogRepository.findByOperatorIdAndShiftStatus(operator.getId(), ShiftStatus.OPEN))
                    .thenReturn(Optional.of(openShift));
            when(paymentRepository.sumByOperatorAndMode(any(), any(), any(), any())).thenReturn(BigDecimal.ZERO);
            when(shiftLogRepository.save(any())).thenReturn(openShift);

            ShiftCloseRequest request = new ShiftCloseRequest(new BigDecimal("1000.00"), null);
            ShiftCloseResponse response = shiftService.closeShift(request, "operator1");

            assertThat(response.cashDifference()).isZero();
        }

        @Test
        @DisplayName("Should throw BusinessException when cash difference exists but no remarks provided")
        void shouldThrowIfDifferenceAndNoRemarks() {
            when(operatorRepository.findByUsername("operator1")).thenReturn(Optional.of(operator));
            when(shiftLogRepository.findByOperatorIdAndShiftStatus(operator.getId(), ShiftStatus.OPEN))
                    .thenReturn(Optional.of(openShift));

            ShiftCloseRequest request = new ShiftCloseRequest(new BigDecimal("950.00"), null);

            assertThatThrownBy(() -> shiftService.closeShift(request, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("remarks are required");
        }
    }
}
