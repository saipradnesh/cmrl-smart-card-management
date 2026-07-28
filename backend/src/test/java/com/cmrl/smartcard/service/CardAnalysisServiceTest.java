package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.adjustment.AdjustmentStatus;
import com.cmrl.smartcard.domain.adjustment.AdjustmentType;
import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.customer.Gender;
import com.cmrl.smartcard.domain.customer.IdType;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.analysis.AdjustmentRequest;
import com.cmrl.smartcard.dto.analysis.AdjustmentResponse;
import com.cmrl.smartcard.dto.analysis.CardAnalysisResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.AdjustmentRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.CardAnalysisServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link CardAnalysisServiceImpl}.
 *
 * Covers: analysis aggregation, journey simulation, adjustment guards,
 * balance update, operator validation, card status validation.
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("CardAnalysisService")
class CardAnalysisServiceTest {

    @Mock SmartCardRepository   smartCardRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock AdjustmentRepository  adjustmentRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks CardAnalysisServiceImpl service;

    // ── Fixtures ──────────────────────────────────────────────

    private SmartCard activeCard;
    private Operator  operator;

    @BeforeEach
    void setUp() throws Exception {
        Customer customer = new Customer();
        setId(customer, UUID.randomUUID());
        customer.setFirstName("Arjun");
        customer.setLastName("Murugan");
        customer.setGender(Gender.MALE);
        customer.setDateOfBirth(LocalDate.of(1990, 5, 15));
        customer.setMobileNumber("9876543210");
        customer.setIdType(IdType.AADHAAR);
        customer.setIdNumber("123456789012");
        customer.setCustomerCategory(CustomerCategory.GENERAL);
        customer.setKycVerified(false);

        activeCard = new SmartCard();
        setId(activeCard, UUID.randomUUID());
        activeCard.setCardNumber("CMRL202401010001");
        activeCard.setHolderName("Mr Arjun Murugan");
        activeCard.setBalance(new BigDecimal("250.00"));
        activeCard.setTotalRecharged(new BigDecimal("500.00"));
        activeCard.setStatus(CardStatus.ACTIVE);
        activeCard.setCardType(CardType.REGULAR);
        activeCard.setIssueDate(LocalDate.now().minusYears(1));
        activeCard.setExpiryDate(LocalDate.now().plusYears(4));
        activeCard.setMobileNumber("9876543210");
        activeCard.setTripCount(5L);
        activeCard.setCustomer(customer);
        setDateTime(activeCard, "createdAt", LocalDateTime.now().minusYears(1));
        setDateTime(activeCard, "updatedAt", LocalDateTime.now().minusDays(1));

        operator = new Operator();
        setId(operator, UUID.randomUUID());
        operator.setUsername("operator1");
        operator.setFullName("Priya Rajan");
        operator.setEmployeeId("EMP003");
    }

    // ── getAnalysis ───────────────────────────────────────────

    @Nested
    @DisplayName("getAnalysis()")
    class GetAnalysis {

        @BeforeEach
        void mock() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(activeCard));
            when(transactionRepository.findBySmartCardIdAndTransactionType(
                    any(), eq(TransactionType.TRIP_DEBIT), any()))
                    .thenReturn(new PageImpl<>(Collections.emptyList()));
            when(transactionRepository.findBySmartCardId(any(), any()))
                    .thenReturn(new PageImpl<>(Collections.emptyList()));
        }

        @Test
        @DisplayName("returns non-null analysis with card info")
        void getAnalysis_returnsCardInfo() {
            CardAnalysisResponse resp = service.getAnalysis("CMRL202401010001");

            assertThat(resp).isNotNull();
            assertThat(resp.card().cardNumber()).isEqualTo("CMRL202401010001");
            assertThat(resp.card().cardStatus()).isEqualTo(CardStatus.ACTIVE);
        }

        @Test
        @DisplayName("balance chip == host in software-only system")
        void getAnalysis_balanceInSync() {
            CardAnalysisResponse resp = service.getAnalysis("CMRL202401010001");

            assertThat(resp.balance().chipBalance()).isEqualByComparingTo("250.00");
            assertThat(resp.balance().hostBalance()).isEqualByComparingTo("250.00");
            assertThat(resp.balance().inSync()).isTrue();
            assertThat(resp.balance().balanceDifference()).isEqualByComparingTo("0.00");
        }

        @Test
        @DisplayName("customer info is populated for registered card")
        void getAnalysis_customerPopulated() {
            CardAnalysisResponse resp = service.getAnalysis("CMRL202401010001");

            assertThat(resp.customer()).isNotNull();
            assertThat(resp.customer().firstName()).isEqualTo("Arjun");
            assertThat(resp.customer().mobileNumber()).isEqualTo("9876543210");
        }

        @Test
        @DisplayName("journey is NO_JOURNEY when no TRIP_DEBIT transactions exist")
        void getAnalysis_noJourney_whenNoTripDebits() {
            CardAnalysisResponse resp = service.getAnalysis("CMRL202401010001");

            assertThat(resp.journey().journeyStatus())
                    .isEqualTo(CardAnalysisResponse.JourneyStatus.NO_JOURNEY);
        }

        @Test
        @DisplayName("card expiry flags are correct")
        void getAnalysis_expiryFlags() {
            CardAnalysisResponse resp = service.getAnalysis("CMRL202401010001");

            assertThat(resp.card().isExpired()).isFalse();
            assertThat(resp.card().daysToExpiry()).isGreaterThan(0);
        }

        @Test
        @DisplayName("throws ResourceNotFoundException for unknown card number")
        void getAnalysis_unknownCard_throws() {
            when(smartCardRepository.findByCardNumber("UNKNOWN"))
                    .thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.getAnalysis("UNKNOWN"))
                    .isInstanceOf(ResourceNotFoundException.class)
                    .hasMessageContaining("UNKNOWN");
        }
    }

    // ── adjust ────────────────────────────────────────────────

    @Nested
    @DisplayName("adjust()")
    class Adjust {

        private AdjustmentRequest creditRequest;
        private AdjustmentRequest debitRequest;

        @BeforeEach
        void setUp() {
            creditRequest = new AdjustmentRequest(
                    AdjustmentType.OVERCHARGE_CORRECTION,
                    new BigDecimal("50.00"),
                    "Overcharge correction for trip on 2024-01-10",
                    null, null
            );
            debitRequest = new AdjustmentRequest(
                    AdjustmentType.OPERATIONAL_DEBIT,
                    new BigDecimal("-30.00"),
                    "Penalty for incomplete journey exit",
                    "PEN-001", "TKT-123"
            );
        }

        @BeforeEach
        void mockCard() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(activeCard));
            when(operatorRepository.findByUsername("operator1"))
                    .thenReturn(Optional.of(operator));
            when(adjustmentRepository.save(any())).thenAnswer(inv -> {
                com.cmrl.smartcard.domain.adjustment.Adjustment a = inv.getArgument(0);
                setId(a, UUID.randomUUID());
                a.setAdjustmentTime(LocalDateTime.now());
                return a;
            });
        }

        @Test
        @DisplayName("credit adjustment increases balance")
        void adjust_credit_increasesBalance() {
            AdjustmentResponse resp = service.adjust("CMRL202401010001",
                    creditRequest, "operator1");

            assertThat(resp.balanceBefore()).isEqualByComparingTo("250.00");
            assertThat(resp.balanceAfter()).isEqualByComparingTo("300.00");
            assertThat(resp.newBalance()).isEqualByComparingTo("300.00");
        }

        @Test
        @DisplayName("debit adjustment decreases balance")
        void adjust_debit_decreasesBalance() {
            AdjustmentResponse resp = service.adjust("CMRL202401010001",
                    debitRequest, "operator1");

            assertThat(resp.balanceAfter()).isEqualByComparingTo("220.00");
        }

        @Test
        @DisplayName("adjustment status is APPROVED")
        void adjust_statusIsApproved() {
            AdjustmentResponse resp = service.adjust("CMRL202401010001",
                    creditRequest, "operator1");

            assertThat(resp.status()).isEqualTo(AdjustmentStatus.APPROVED);
        }

        @Test
        @DisplayName("operator name is included in response")
        void adjust_operatorNameInResponse() {
            AdjustmentResponse resp = service.adjust("CMRL202401010001",
                    creditRequest, "operator1");

            assertThat(resp.operatorName()).isEqualTo("Priya Rajan");
        }

        @Test
        @DisplayName("SmartCard balance is saved with updated value")
        void adjust_cardBalanceSaved() {
            ArgumentCaptor<SmartCard> cardCaptor = ArgumentCaptor.forClass(SmartCard.class);
            service.adjust("CMRL202401010001", creditRequest, "operator1");
            verify(smartCardRepository).save(cardCaptor.capture());
            assertThat(cardCaptor.getValue().getBalance()).isEqualByComparingTo("300.00");
        }

        @Test
        @DisplayName("throws BusinessException when debit would make balance negative")
        void adjust_negativeBalance_throws() {
            AdjustmentRequest bigDebit = new AdjustmentRequest(
                    AdjustmentType.OPERATIONAL_DEBIT,
                    new BigDecimal("-999.00"),
                    "Large debit that exceeds current balance",
                    null, null
            );
            assertThatThrownBy(() ->
                    service.adjust("CMRL202401010001", bigDebit, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("negative");
        }

        @Test
        @DisplayName("throws BusinessException for LOST card")
        void adjust_lostCard_throws() {
            activeCard.setStatus(CardStatus.LOST);
            assertThatThrownBy(() ->
                    service.adjust("CMRL202401010001", creditRequest, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("LOST");
        }

        @Test
        @DisplayName("throws BusinessException when operator not found")
        void adjust_operatorNotFound_throws() {
            when(operatorRepository.findByUsername("ghost")).thenReturn(Optional.empty());
            assertThatThrownBy(() ->
                    service.adjust("CMRL202401010001", creditRequest, "ghost"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("ghost");
        }
    }

    // ── Helpers ───────────────────────────────────────────────

    private void setId(Object entity, UUID id) throws Exception {
        Field f = entity.getClass().getSuperclass().getDeclaredField("id");
        f.setAccessible(true);
        f.set(entity, id);
    }

    private void setDateTime(Object entity, String field, LocalDateTime value) {
        try {
            Field f = entity.getClass().getSuperclass().getDeclaredField(field);
            f.setAccessible(true);
            f.set(entity, value);
        } catch (Exception ignored) {}
    }
}
