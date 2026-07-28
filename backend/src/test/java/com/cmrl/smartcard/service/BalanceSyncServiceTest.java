package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.receipt.Receipt;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.sync.BalanceSyncInfoResponse;
import com.cmrl.smartcard.dto.sync.BalanceSyncRequest;
import com.cmrl.smartcard.dto.sync.BalanceSyncResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.BalanceSyncServiceImpl;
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
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("BalanceSyncService")
class BalanceSyncServiceTest {

    @Mock SmartCardRepository   smartCardRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock ReceiptRepository     receiptRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks BalanceSyncServiceImpl service;

    private SmartCard card;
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

        card = new SmartCard();
        setId(card, UUID.randomUUID());
        card.setCardNumber("CMRL202401010001");
        card.setHolderName("Mr Arjun Murugan");
        card.setBalance(new BigDecimal("500.00"));      // chip balance
        card.setHostBalance(new BigDecimal("300.00"));  // host balance
        card.setStatus(CardStatus.ACTIVE);
        card.setCardType(CardType.REGULAR);
        card.setIssueDate(LocalDate.now().minusYears(1));
        card.setExpiryDate(LocalDate.now().plusYears(4));
        card.setTotalRecharged(new BigDecimal("800.00"));

        savedTxn = new Transaction();
        setId(savedTxn, UUID.randomUUID());
        savedTxn.setReferenceNumber("SYN123456");
        savedTxn.setTransactionTime(LocalDateTime.now());
        savedTxn.setTransactionStatus(TransactionStatus.SUCCESS);
    }

    // ── getCardSyncInfo ───────────────────────────────────────

    @Nested
    @DisplayName("getCardSyncInfo()")
    class GetCardSyncInfo {

        @BeforeEach
        void mock() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(card));
        }

        @Test
        @DisplayName("returns correct chip and host balances")
        void returnsBalances() {
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.chipBalance()).isEqualByComparingTo("500.00");
            assertThat(info.hostBalance()).isEqualByComparingTo("300.00");
        }

        @Test
        @DisplayName("available capacity = 2000 - chipBalance")
        void availableCapacity() {
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.availableChipCapacity()).isEqualByComparingTo("1500.00");
        }

        @Test
        @DisplayName("pending sync = min(hostBalance, availableCapacity)")
        void pendingSyncAmount() {
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            // min(300, 1500) = 300
            assertThat(info.pendingSyncAmount()).isEqualByComparingTo("300.00");
        }

        @Test
        @DisplayName("canSync is true when host > 0 and chip < 2000")
        void canSync_true() {
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.canSync()).isTrue();
        }

        @Test
        @DisplayName("canSync false when hostBalance is zero")
        void canSync_false_noHostBalance() {
            card.setHostBalance(BigDecimal.ZERO);
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.canSync()).isFalse();
            assertThat(info.syncStatusMessage()).contains("₹0");
        }

        @Test
        @DisplayName("canSync false when chip is already at 2000")
        void canSync_false_chipAtMax() {
            card.setBalance(new BigDecimal("2000.00"));
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.canSync()).isFalse();
            assertThat(info.syncStatusMessage()).contains("maximum");
        }

        @Test
        @DisplayName("pending sync capped at available capacity")
        void pendingSync_cappedAtCapacity() {
            card.setBalance(new BigDecimal("1800.00"));   // only 200 capacity
            card.setHostBalance(new BigDecimal("500.00")); // host has 500
            BalanceSyncInfoResponse info = service.getCardSyncInfo("CMRL202401010001");
            assertThat(info.pendingSyncAmount()).isEqualByComparingTo("200.00");
        }
    }

    // ── executeSync ───────────────────────────────────────────

    @Nested
    @DisplayName("executeSync() — happy path")
    class ExecuteSync {

        @BeforeEach
        void mock() {
            when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                    .thenReturn(Optional.of(card));
            when(operatorRepository.findByUsername("operator1"))
                    .thenReturn(Optional.of(operator));
            when(smartCardRepository.save(any())).thenReturn(card);
            when(transactionRepository.save(any())).thenReturn(savedTxn);
            when(receiptRepository.save(any())).thenAnswer(inv -> {
                Receipt r = inv.getArgument(0);
                setId(r, UUID.randomUUID());
                return r;
            });
        }

        @Test
        @DisplayName("chip balance increases by transferred amount")
        void chipBalanceIncreases() {
            BalanceSyncResponse resp = service.executeSync(
                    new BalanceSyncRequest("CMRL202401010001"), "operator1");
            assertThat(resp.newChipBalance()).isEqualByComparingTo("800.00"); // 500 + 300
        }

        @Test
        @DisplayName("host balance decreases by transferred amount")
        void hostBalanceDecreases() {
            BalanceSyncResponse resp = service.executeSync(
                    new BalanceSyncRequest("CMRL202401010001"), "operator1");
            assertThat(resp.newHostBalance()).isEqualByComparingTo("0.00");
        }

        @Test
        @DisplayName("transferred amount is min(host, capacity)")
        void transferredAmount() {
            BalanceSyncResponse resp = service.executeSync(
                    new BalanceSyncRequest("CMRL202401010001"), "operator1");
            assertThat(resp.transferredAmount()).isEqualByComparingTo("300.00");
        }

        @Test
        @DisplayName("transfer capped at available chip capacity")
        void transfer_cappedAtCapacity() {
            card.setBalance(new BigDecimal("1900.00"));  // only 100 cap
            card.setHostBalance(new BigDecimal("500.00"));

            BalanceSyncResponse resp = service.executeSync(
                    new BalanceSyncRequest("CMRL202401010001"), "operator1");

            assertThat(resp.transferredAmount()).isEqualByComparingTo("100.00");
            assertThat(resp.newChipBalance()).isEqualByComparingTo("2000.00");
            assertThat(resp.newHostBalance()).isEqualByComparingTo("400.00");
        }

        @Test
        @DisplayName("SmartCard is saved with updated balances")
        void cardSavedWithNewBalances() {
            service.executeSync(new BalanceSyncRequest("CMRL202401010001"), "operator1");
            ArgumentCaptor<SmartCard> captor = ArgumentCaptor.forClass(SmartCard.class);
            verify(smartCardRepository).save(captor.capture());
            assertThat(captor.getValue().getBalance()).isEqualByComparingTo("800.00");
            assertThat(captor.getValue().getHostBalance()).isEqualByComparingTo("0.00");
        }

        @Test
        @DisplayName("transaction type is BALANCE_SYNC")
        void transactionType() {
            service.executeSync(new BalanceSyncRequest("CMRL202401010001"), "operator1");
            ArgumentCaptor<Transaction> captor = ArgumentCaptor.forClass(Transaction.class);
            verify(transactionRepository).save(captor.capture());
            assertThat(captor.getValue().getTransactionType())
                    .isEqualTo(TransactionType.BALANCE_SYNC);
        }

        @Test
        @DisplayName("receipt number starts with RCP-")
        void receiptNumberFormat() {
            BalanceSyncResponse resp = service.executeSync(
                    new BalanceSyncRequest("CMRL202401010001"), "operator1");
            assertThat(resp.receiptNumber()).startsWith("RCP-");
        }
    }

    // ── Guards ────────────────────────────────────────────────

    @Test
    @DisplayName("throws ResourceNotFoundException for unknown card")
    void unknownCard_throws() {
        when(smartCardRepository.findByCardNumber("UNKNOWN")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.executeSync(
                new BalanceSyncRequest("UNKNOWN"), "operator1"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(transactionRepository, never()).save(any());
    }

    @Test
    @DisplayName("throws BusinessException for non-ACTIVE card")
    void nonActiveCard_throws() {
        card.setStatus(CardStatus.BLOCKED);
        when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                .thenReturn(Optional.of(card));
        assertThatThrownBy(() -> service.executeSync(
                new BalanceSyncRequest("CMRL202401010001"), "operator1"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("ACTIVE");
    }

    @Test
    @DisplayName("throws BusinessException when host balance is zero")
    void zeroHostBalance_throws() {
        card.setHostBalance(BigDecimal.ZERO);
        when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                .thenReturn(Optional.of(card));
        assertThatThrownBy(() -> service.executeSync(
                new BalanceSyncRequest("CMRL202401010001"), "operator1"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("No balance available");
    }

    @Test
    @DisplayName("throws BusinessException when chip is at max capacity")
    void chipAtMax_throws() {
        card.setBalance(new BigDecimal("2000.00"));
        when(smartCardRepository.findByCardNumber("CMRL202401010001"))
                .thenReturn(Optional.of(card));
        assertThatThrownBy(() -> service.executeSync(
                new BalanceSyncRequest("CMRL202401010001"), "operator1"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("maximum capacity");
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
            } catch (NoSuchFieldException e) { cls = cls.getSuperclass(); }
        }
    }
}
