package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.payment.PaymentMode;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.dto.recharge.RechargeRequest;
import com.cmrl.smartcard.dto.recharge.RechargeResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.RechargeServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link RechargeServiceImpl}.
 *
 * <p>Covers: happy path, card-not-found, card status guards,
 * card expiry guard, max-balance ceiling, cash payment validation,
 * and operator/station validation.</p>
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("RechargeService")
class RechargeServiceTest {

    @Mock SmartCardRepository   smartCardRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock PaymentRepository     paymentRepository;
    @Mock ReceiptRepository     receiptRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks RechargeServiceImpl service;

    // ── Fixtures ──────────────────────────────────────────────

    private SmartCard  activeCard;
    private Operator   operator;
    private Station    station;
    private Transaction savedTxn;
    private Receipt    savedReceipt;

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
        operator.setAssignedStation(station);

        activeCard = new SmartCard();
        setId(activeCard, UUID.randomUUID());
        activeCard.setCardNumber("CMRL202401010001");
        activeCard.setHolderName("Mr Arjun Murugan");
        activeCard.setBalance(new BigDecimal("100.00"));
        activeCard.setTotalRecharged(new BigDecimal("200.00"));
        activeCard.setStatus(CardStatus.ACTIVE);
        activeCard.setCardType(CardType.REGULAR);
        activeCard.setIssueDate(LocalDate.now().minusYears(1));
        activeCard.setExpiryDate(LocalDate.now().plusYears(4));
        activeCard.setMobileNumber("9876543210");

        savedTxn = new Transaction();
        setId(savedTxn, UUID.randomUUID());
        savedTxn.setReferenceNumber("RCH123456");
        savedTxn.setTransactionTime(java.time.LocalDateTime.now());
        savedTxn.setTransactionStatus(TransactionStatus.SUCCESS);

        savedReceipt = new Receipt();
        setId(savedReceipt, UUID.randomUUID());
        savedReceipt.setReceiptNumber("RCP-2024-00000001");
    }

    // ── Happy path ────────────────────────────────────────────

    @Nested
    @DisplayName("recharge() — happy path")
    class HappyPath {

        @BeforeEach
        void mockSuccess() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(activeCard));
            when(operatorRepository.findByUsername("operator1"))
                    .thenReturn(Optional.of(operator));
            when(smartCardRepository.save(any())).thenReturn(activeCard);
            when(transactionRepository.save(any())).thenReturn(savedTxn);
            when(paymentRepository.save(any())).thenReturn(null);
            when(receiptRepository.save(any())).thenReturn(savedReceipt);
        }

        @Test
        @DisplayName("cash recharge — balance increases correctly")
        void cashRecharge_balanceUpdated() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("200.00"), new BigDecimal("200.00"));

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.balanceBefore()).isEqualByComparingTo("100.00");
            assertThat(resp.balanceAfter()).isEqualByComparingTo("300.00");
            assertThat(resp.rechargeAmount()).isEqualByComparingTo("200.00");
        }

        @Test
        @DisplayName("cash recharge — change amount calculated correctly")
        void cashRecharge_changeCalculated() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("100.00"), new BigDecimal("500.00"));

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.changeAmount()).isEqualByComparingTo("400.00");
        }

        @Test
        @DisplayName("UPI recharge — change is zero")
        void upiRecharge_changeIsZero() {
            RechargeRequest req = new RechargeRequest(
                    "CMRL202401010001", new BigDecimal("500.00"),
                    PaymentMode.UPI, null, "UPI123456", null);

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.changeAmount()).isEqualByComparingTo("0.00");
        }

        @Test
        @DisplayName("receipt number starts with RCP-")
        void recharge_receiptNumberFormat() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("50.00"), new BigDecimal("50.00"));

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.receiptNumber()).startsWith("RCP-");
        }

        @Test
        @DisplayName("transaction reference starts with RCH")
        void recharge_txnRefFormat() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("50.00"), new BigDecimal("50.00"));

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.transactionReference()).startsWith("RCH");
        }

        @Test
        @DisplayName("SmartCard.totalRecharged is incremented")
        void recharge_totalRechargedIncremented() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("100.00"), new BigDecimal("100.00"));
            ArgumentCaptor<SmartCard> cardCaptor = ArgumentCaptor.forClass(SmartCard.class);

            service.recharge(req, "operator1");

            verify(smartCardRepository).save(cardCaptor.capture());
            assertThat(cardCaptor.getValue().getTotalRecharged())
                    .isEqualByComparingTo("300.00"); // 200 + 100
        }

        @Test
        @DisplayName("station name is included in response")
        void recharge_stationNameInResponse() {
            RechargeRequest req = cashRequest("CMRL202401010001",
                    new BigDecimal("50.00"), new BigDecimal("50.00"));

            RechargeResponse resp = service.recharge(req, "operator1");

            assertThat(resp.stationName()).isEqualTo("High Court");
        }
    }

    // ── Guard: card not found ─────────────────────────────────

    @Test
    @DisplayName("throws ResourceNotFoundException for unknown card number")
    void recharge_cardNotFound_throws() {
        when(smartCardRepository.findByCardNumber("UNKNOWN")).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
                service.recharge(cashRequest("UNKNOWN",
                        new BigDecimal("100.00"), new BigDecimal("100.00")),
                        "operator1"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("UNKNOWN");

        verify(transactionRepository, never()).save(any());
    }

    // ── Guard: card status ────────────────────────────────────

    @Nested
    @DisplayName("Card status guards")
    class CardStatusGuards {

        @Test
        @DisplayName("throws BusinessException for BLOCKED card")
        void blockedCard_throws() {
            activeCard.setStatus(CardStatus.BLOCKED);
            when(smartCardRepository.findByCardNumber(anyString()))
                    .thenReturn(Optional.of(activeCard));

            assertThatThrownBy(() ->
                    service.recharge(cashRequest("CMRL202401010001",
                            new BigDecimal("100.00"), new BigDecimal("100.00")),
                            "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("BLOCKED");

            verify(transactionRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws BusinessException for EXPIRED status card")
        void expiredStatusCard_throws() {
            activeCard.setStatus(CardStatus.EXPIRED);
            when(smartCardRepository.findByCardNumber(anyString()))
                    .thenReturn(Optional.of(activeCard));

            assertThatThrownBy(() ->
                    service.recharge(cashRequest("CMRL202401010001",
                            new BigDecimal("100.00"), new BigDecimal("100.00")),
                            "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("EXPIRED");
        }

        @Test
        @DisplayName("throws BusinessException when expiry date is in the past")
        void expiredCard_byDate_throws() {
            activeCard.setStatus(CardStatus.ACTIVE);
            activeCard.setExpiryDate(LocalDate.now().minusDays(1));
            when(smartCardRepository.findByCardNumber(anyString()))
                    .thenReturn(Optional.of(activeCard));

            assertThatThrownBy(() ->
                    service.recharge(cashRequest("CMRL202401010001",
                            new BigDecimal("100.00"), new BigDecimal("100.00")),
                            "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("expired");
        }
    }

    // ── Guard: max balance ────────────────────────────────────

    @Test
    @DisplayName("throws BusinessException when recharge would exceed ₹10,000 limit")
    void recharge_maxBalanceExceeded_throws() {
        activeCard.setBalance(new BigDecimal("9999.00"));
        when(smartCardRepository.findByCardNumber(anyString()))
                .thenReturn(Optional.of(activeCard));

        assertThatThrownBy(() ->
                service.recharge(cashRequest("CMRL202401010001",
                        new BigDecimal("500.00"), new BigDecimal("500.00")),
                        "operator1"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("maximum");
    }

    // ── Guard: cash payment validation ────────────────────────

    @Nested
    @DisplayName("Cash payment validation")
    class CashValidation {

        @Test
        @DisplayName("throws BusinessException when tenderedAmount is null for CASH")
        void cashWithoutTendered_throws() {
            when(smartCardRepository.findByCardNumber(anyString()))
                    .thenReturn(Optional.of(activeCard));

            RechargeRequest req = new RechargeRequest(
                    "CMRL202401010001", new BigDecimal("100.00"),
                    PaymentMode.CASH, null, null, null);

            assertThatThrownBy(() -> service.recharge(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Tendered amount is required");
        }

        @Test
        @DisplayName("throws BusinessException when tenderedAmount < recharge amount")
        void insufficientTendered_throws() {
            when(smartCardRepository.findByCardNumber(anyString()))
                    .thenReturn(Optional.of(activeCard));

            RechargeRequest req = new RechargeRequest(
                    "CMRL202401010001", new BigDecimal("200.00"),
                    PaymentMode.CASH, new BigDecimal("100.00"), null, null);

            assertThatThrownBy(() -> service.recharge(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("less than recharge amount");
        }
    }

    // ── Helpers ───────────────────────────────────────────────

    private RechargeRequest cashRequest(String cardNumber,
                                         BigDecimal amount,
                                         BigDecimal tendered) {
        return new RechargeRequest(cardNumber, amount,
                PaymentMode.CASH, tendered, null, null);
    }

    private void setId(Object entity, UUID id) throws Exception {
        Field f = entity.getClass().getSuperclass().getDeclaredField("id");
        f.setAccessible(true);
        f.set(entity, id);
    }
}
