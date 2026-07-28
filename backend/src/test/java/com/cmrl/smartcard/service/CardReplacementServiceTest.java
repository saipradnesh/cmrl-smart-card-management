package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.payment.Payment;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.replacement.CardReplacementRequest;
import com.cmrl.smartcard.dto.replacement.CardReplacementResponse;
import com.cmrl.smartcard.dto.replacement.ReplacementReason;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.DuplicateResourceException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.PaymentRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.CardReplacementServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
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
 * Unit tests for the updated {@link CardReplacementServiceImpl}.
 *
 * <p>Validates CMRL business rules:
 * <ul>
 *   <li>Only BLOCKED cards are eligible for replacement.</li>
 *   <li>Replacement fee is ₹100.</li>
 *   <li>New card starts with ₹100 initial balance.</li>
 *   <li>Old balance is forfeited — NOT transferred.</li>
 *   <li>Old card remains BLOCKED.</li>
 *   <li>Payment record is created.</li>
 *   <li>ACTIVE, EXPIRED, LOST, DAMAGED cards are rejected.</li>
 * </ul>
 * </p>
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("CardReplacementService — CMRL Business Rules")
class CardReplacementServiceTest {

    @Mock SmartCardRepository   smartCardRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock PaymentRepository     paymentRepository;
    @Mock ReceiptRepository     receiptRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks CardReplacementServiceImpl service;

    private static final BigDecimal REPLACEMENT_FEE     = new BigDecimal("100.00");
    private static final BigDecimal INITIAL_NEW_BALANCE = new BigDecimal("100.00");

    // ── Fixtures ──────────────────────────────────────────────

    private SmartCard blockedOldCard;
    private Operator  operator;
    private Station   station;
    private Transaction savedTxn;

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

        // Old card is BLOCKED with ₹350 on it (will be forfeited)
        blockedOldCard = new SmartCard();
        setId(blockedOldCard, UUID.randomUUID());
        blockedOldCard.setCardNumber("CMRL202401010001");
        blockedOldCard.setHolderName("Mr Arjun Murugan");
        blockedOldCard.setBalance(new BigDecimal("350.00"));
        blockedOldCard.setTotalRecharged(new BigDecimal("700.00"));
        blockedOldCard.setStatus(CardStatus.BLOCKED);        // MUST be BLOCKED
        blockedOldCard.setCardType(CardType.REGULAR);
        blockedOldCard.setIssueDate(LocalDate.now().minusYears(2));
        blockedOldCard.setExpiryDate(LocalDate.now().plusYears(3));
        blockedOldCard.setMobileNumber("9876543210");

        savedTxn = new Transaction();
        setId(savedTxn, UUID.randomUUID());
        savedTxn.setReferenceNumber("RPL123456");
        savedTxn.setTransactionTime(LocalDateTime.now());
        savedTxn.setTransactionStatus(TransactionStatus.SUCCESS);
    }

    // ── readNewCard ───────────────────────────────────────────

    @Test
    @DisplayName("readNewCard returns a reference with NWCR prefix")
    void readNewCard_returnsNwcrPrefixedReference() {
        when(smartCardRepository.existsByCardNumber(anyString())).thenReturn(false);

        CardReadResponse resp = service.readNewCard();

        assertThat(resp.cardReferenceNumber()).startsWith("NWCR");
        assertThat(resp.readAt()).isNotBlank();
    }

    // ── Happy path ────────────────────────────────────────────

    @Nested
    @DisplayName("replaceCard() — happy path (BLOCKED card)")
    class HappyPath {

        private CardReplacementRequest req;

        @BeforeEach
        void mockSuccess() throws Exception {
            req = new CardReplacementRequest(
                    "CMRL202401010001", "NWCR202401010001",
                    ReplacementReason.DAMAGED, "Chip not reading");

            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(blockedOldCard));
            when(smartCardRepository.existsByCardNumber("NWCR202401010001"))
                    .thenReturn(false);
            when(operatorRepository.findByUsername("operator1"))
                    .thenReturn(Optional.of(operator));
            when(smartCardRepository.save(any(SmartCard.class))).thenAnswer(inv -> {
                SmartCard sc = inv.getArgument(0);
                if (sc.getId() == null) setId(sc, UUID.randomUUID());
                return sc;
            });
            when(transactionRepository.save(any())).thenReturn(savedTxn);
            when(paymentRepository.save(any())).thenAnswer(inv -> {
                Payment p = inv.getArgument(0);
                setId(p, UUID.randomUUID());
                return p;
            });
            when(receiptRepository.save(any())).thenAnswer(inv -> {
                Receipt r = inv.getArgument(0);
                setId(r, UUID.randomUUID());
                return r;
            });
        }

        @Test
        @DisplayName("new card initial balance is ₹100 — NOT the old card's balance")
        void newCard_initialBalance_isOneHundred() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.newCard().balance()).isEqualByComparingTo(INITIAL_NEW_BALANCE);
        }

        @Test
        @DisplayName("old card balance (₹350) is reported as forfeited — not transferred")
        void oldCard_balance_isForfeited() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.forfeitedBalance()).isEqualByComparingTo("350.00");
            assertThat(resp.newCard().balance()).isEqualByComparingTo("100.00"); // not 350
        }

        @Test
        @DisplayName("replacement fee in response is ₹100")
        void replacementFee_isOneHundred() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.replacementFee()).isEqualByComparingTo(REPLACEMENT_FEE);
        }

        @Test
        @DisplayName("old card status remains BLOCKED — not changed")
        void oldCard_statusRemains_BLOCKED() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.oldCard().cardStatus()).isEqualTo(CardStatus.BLOCKED);
            // Crucially: old card is NOT saved (no status mutation)
            verify(smartCardRepository).save(any()); // only new card is saved
        }

        @Test
        @DisplayName("new card status is ACTIVE")
        void newCard_statusIs_ACTIVE() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.newCard().cardStatus()).isEqualTo(CardStatus.ACTIVE);
        }

        @Test
        @DisplayName("new card copies card type from old card")
        void newCard_copiesCardType() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.newCard().cardType()).isEqualTo(CardType.REGULAR);
        }

        @Test
        @DisplayName("transaction amount is ₹100 (replacement fee)")
        void transaction_amountIs_fee() {
            ArgumentCaptor<Transaction> captor = ArgumentCaptor.forClass(Transaction.class);
            service.replaceCard(req, "operator1");
            verify(transactionRepository).save(captor.capture());

            assertThat(captor.getValue().getAmount()).isEqualByComparingTo("100.00");
            assertThat(captor.getValue().getBalanceAfter()).isEqualByComparingTo("100.00");
            assertThat(captor.getValue().getTransactionType())
                    .isEqualTo(TransactionType.CARD_REPLACEMENT);
        }

        @Test
        @DisplayName("payment record is created for ₹100")
        void payment_recordCreated_forFee() {
            ArgumentCaptor<Payment> captor = ArgumentCaptor.forClass(Payment.class);
            service.replaceCard(req, "operator1");
            verify(paymentRepository).save(captor.capture());

            assertThat(captor.getValue().getAmount()).isEqualByComparingTo("100.00");
            assertThat(captor.getValue().getPaymentStatus())
                    .isEqualTo(com.cmrl.smartcard.domain.payment.PaymentStatus.SUCCESS);
        }

        @Test
        @DisplayName("receipt number starts with RCP-")
        void receipt_numberFormat() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.receiptNumber()).startsWith("RCP-");
        }

        @Test
        @DisplayName("holder name is carried over from old card")
        void holderName_carriedOver() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.holderName()).isEqualTo("Mr Arjun Murugan");
        }

        @Test
        @DisplayName("station name is included in response")
        void stationName_inResponse() {
            CardReplacementResponse resp = service.replaceCard(req, "operator1");

            assertThat(resp.stationName()).isEqualTo("High Court");
        }
    }

    // ── Status guard tests ────────────────────────────────────

    @Nested
    @DisplayName("replaceCard() — status guards")
    class StatusGuards {

        @Test
        @DisplayName("throws ResourceNotFoundException when old card does not exist")
        void oldCardNotFound_throws() {
            when(smartCardRepository.findByCardNumber("UNKNOWN")).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.replaceCard(
                    new CardReplacementRequest("UNKNOWN", "NWCR001",
                            ReplacementReason.DAMAGED, null),
                    "operator1"))
                    .isInstanceOf(ResourceNotFoundException.class)
                    .hasMessageContaining("UNKNOWN");

            verify(smartCardRepository, never()).save(any());
            verify(paymentRepository,   never()).save(any());
        }

        @ParameterizedTest(name = "rejects card with status {0}")
        @EnumSource(value = CardStatus.class,
                    names = {"ACTIVE", "EXPIRED", "LOST", "DAMAGED", "INACTIVE"})
        @DisplayName("throws BusinessException for non-BLOCKED statuses")
        void nonBlockedStatus_throws(CardStatus status) {
            blockedOldCard.setStatus(status);
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(blockedOldCard));

            assertThatThrownBy(() -> service.replaceCard(
                    new CardReplacementRequest("CMRL202401010001", "NWCR001",
                            ReplacementReason.DAMAGED, null),
                    "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining(status.name());

            verify(smartCardRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws DuplicateResourceException when new card number already exists")
        void duplicateNewCardNumber_throws() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(blockedOldCard));
            when(smartCardRepository.existsByCardNumber("NWCR_EXISTS"))
                    .thenReturn(true);

            assertThatThrownBy(() -> service.replaceCard(
                    new CardReplacementRequest("CMRL202401010001", "NWCR_EXISTS",
                            ReplacementReason.DAMAGED, null),
                    "operator1"))
                    .isInstanceOf(DuplicateResourceException.class);
        }

        @Test
        @DisplayName("throws BusinessException when operator has no assigned station")
        void operatorWithoutStation_throws() {
            operator.setAssignedStation(null);
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(blockedOldCard));
            when(smartCardRepository.existsByCardNumber("NWCR001")).thenReturn(false);
            when(operatorRepository.findByUsername("operator1")).thenReturn(Optional.of(operator));

            assertThatThrownBy(() -> service.replaceCard(
                    new CardReplacementRequest("CMRL202401010001", "NWCR001",
                            ReplacementReason.DAMAGED, null),
                    "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("station");
        }
    }

    // ── Helper ────────────────────────────────────────────────

    private void setId(Object entity, UUID id) throws Exception {
        Class<?> cls = entity.getClass();
        while (cls != null) {
            try {
                Field f = cls.getDeclaredField("id");
                f.setAccessible(true);
                f.set(entity, id);
                return;
            } catch (NoSuchFieldException e) {
                cls = cls.getSuperclass();
            }
        }
    }
}
