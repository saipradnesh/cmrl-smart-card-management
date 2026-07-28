package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.customer.Gender;
import com.cmrl.smartcard.domain.customer.IdType;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.otp.OtpRecord;
import com.cmrl.smartcard.domain.otp.OtpStatus;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.domain.transaction.TransactionStatus;
import com.cmrl.smartcard.domain.transaction.TransactionType;
import com.cmrl.smartcard.dto.block.BlockReason;
import com.cmrl.smartcard.dto.block.CardBlockResponse;
import com.cmrl.smartcard.dto.block.CustomerSearchResponse;
import com.cmrl.smartcard.dto.block.GenerateOtpRequest;
import com.cmrl.smartcard.dto.block.GenerateOtpResponse;
import com.cmrl.smartcard.dto.block.VerifyOtpAndBlockRequest;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.CustomerRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.OtpRecordRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.CardBlockServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("CardBlockService")
class CardBlockServiceTest {

    @Mock CustomerRepository    customerRepository;
    @Mock SmartCardRepository   smartCardRepository;
    @Mock OtpRecordRepository   otpRecordRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock ReceiptRepository     receiptRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks CardBlockServiceImpl service;

    // ── Fixtures ──────────────────────────────────────────────
    private Customer  customer;
    private SmartCard activeCard;
    private Operator  operator;
    private Station   station;
    private OtpRecord pendingOtp;
    private Transaction savedTxn;

    @BeforeEach
    void setUp() throws Exception {
        ReflectionTestUtils.setField(service, "activeProfile", "dev");

        station = new Station();
        setId(station, UUID.randomUUID());
        station.setStationCode("HMS");
        station.setStationName("High Court");

        operator = new Operator();
        setId(operator, UUID.randomUUID());
        operator.setUsername("operator1");
        operator.setFullName("Priya Rajan");
        operator.setAssignedStation(station);

        customer = new Customer();
        setId(customer, UUID.randomUUID());
        customer.setFirstName("Arjun");
        customer.setLastName("Murugan");
        customer.setMobileNumber("9876543210");
        customer.setGender(Gender.MALE);
        customer.setDateOfBirth(LocalDate.of(1990, 1, 1));
        customer.setIdType(IdType.AADHAAR);
        customer.setIdNumber("123456789012");
        customer.setCustomerCategory(CustomerCategory.GENERAL);
        customer.setIsActive(Boolean.TRUE);
        customer.setKycVerified(Boolean.FALSE);

        activeCard = new SmartCard();
        setId(activeCard, UUID.randomUUID());
        activeCard.setCardNumber("CMRL202401010001");
        activeCard.setHolderName("Mr Arjun Murugan");
        activeCard.setBalance(new BigDecimal("250.00"));
        activeCard.setStatus(CardStatus.ACTIVE);
        activeCard.setCardType(CardType.REGULAR);
        activeCard.setIssueDate(LocalDate.now().minusYears(1));
        activeCard.setExpiryDate(LocalDate.now().plusYears(4));
        activeCard.setMobileNumber("9876543210");
        activeCard.setCustomer(customer);

        pendingOtp = new OtpRecord();
        setId(pendingOtp, UUID.randomUUID());
        pendingOtp.setCustomer(customer);
        pendingOtp.setSmartCard(activeCard);
        pendingOtp.setOtpCode("123456");
        pendingOtp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        pendingOtp.setStatus(OtpStatus.PENDING);
        pendingOtp.setSentToMobile("9876543210");
        pendingOtp.setAttemptCount(0);

        savedTxn = new Transaction();
        setId(savedTxn, UUID.randomUUID());
        savedTxn.setReferenceNumber("BLK123456");
        savedTxn.setTransactionTime(LocalDateTime.now());
        savedTxn.setTransactionStatus(TransactionStatus.SUCCESS);
    }

    // ── searchCustomer ────────────────────────────────────────
    @Nested
    @DisplayName("searchCustomer()")
    class SearchCustomer {

        @Test
        @DisplayName("returns customer with active cards only")
        void returnsOnlyActiveCards() {
            SmartCard blockedCard = new SmartCard();
            setIdSilent(blockedCard, UUID.randomUUID());
            blockedCard.setStatus(CardStatus.BLOCKED);
            blockedCard.setCardNumber("CMRL999");
            blockedCard.setHolderName("Test");
            blockedCard.setBalance(BigDecimal.ZERO);
            blockedCard.setCardType(CardType.REGULAR);
            blockedCard.setIssueDate(LocalDate.now().minusYears(1));
            blockedCard.setExpiryDate(LocalDate.now().plusYears(4));

            when(customerRepository.findByMobileNumber("9876543210"))
                    .thenReturn(Optional.of(customer));
            when(smartCardRepository.findByCustomerId(customer.getId()))
                    .thenReturn(List.of(activeCard, blockedCard));

            CustomerSearchResponse resp = service.searchCustomer("9876543210");

            assertThat(resp.activeCards()).hasSize(1);
            assertThat(resp.activeCards().get(0).cardNumber()).isEqualTo("CMRL202401010001");
        }

        @Test
        @DisplayName("throws ResourceNotFoundException for unknown mobile")
        void unknownMobile_throws() {
            when(customerRepository.findByMobileNumber("9999999999")).thenReturn(Optional.empty());
            assertThatThrownBy(() -> service.searchCustomer("9999999999"))
                    .isInstanceOf(ResourceNotFoundException.class);
        }

        @Test
        @DisplayName("throws BusinessException for inactive customer")
        void inactiveCustomer_throws() {
            customer.setIsActive(Boolean.FALSE);
            when(customerRepository.findByMobileNumber("9876543210"))
                    .thenReturn(Optional.of(customer));
            assertThatThrownBy(() -> service.searchCustomer("9876543210"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("inactive");
        }
    }

    // ── generateOtp ───────────────────────────────────────────
    @Nested
    @DisplayName("generateOtp()")
    class GenerateOtp {

        @BeforeEach
        void mockBase() {
            when(smartCardRepository.findById(activeCard.getId()))
                    .thenReturn(Optional.of(activeCard));
            when(otpRecordRepository.countBySmartCardIdAndStatus(any(), eq(OtpStatus.PENDING)))
                    .thenReturn(0L);
            when(otpRecordRepository.save(any(OtpRecord.class))).thenAnswer(inv -> {
                OtpRecord o = inv.getArgument(0);
                setIdSilent(o, UUID.randomUUID());
                return o;
            });
        }

        @Test
        @DisplayName("returns OTP code in dev mode")
        void devMode_returnsOtpCode() {
            GenerateOtpRequest req = new GenerateOtpRequest(
                    activeCard.getId(), BlockReason.LOST, null);

            GenerateOtpResponse resp = service.generateOtp(req, "operator1");

            assertThat(resp.otpCode()).isNotBlank();
            assertThat(resp.otpCode()).matches("\\d{6}");
        }

        @Test
        @DisplayName("masked mobile hides first 6 digits")
        void maskedMobile_correct() {
            GenerateOtpRequest req = new GenerateOtpRequest(
                    activeCard.getId(), BlockReason.LOST, null);

            GenerateOtpResponse resp = service.generateOtp(req, "operator1");

            assertThat(resp.maskedMobile()).startsWith("XXXXXX");
            assertThat(resp.maskedMobile()).endsWith("3210");
        }

        @Test
        @DisplayName("TTL is 5 minutes")
        void ttl_isFiveMinutes() {
            GenerateOtpRequest req = new GenerateOtpRequest(
                    activeCard.getId(), BlockReason.LOST, null);

            GenerateOtpResponse resp = service.generateOtp(req, "operator1");

            assertThat(resp.ttlMinutes()).isEqualTo(5);
        }

        @Test
        @DisplayName("throws BusinessException for non-ACTIVE card")
        void nonActiveCard_throws() {
            activeCard.setStatus(CardStatus.BLOCKED);
            GenerateOtpRequest req = new GenerateOtpRequest(
                    activeCard.getId(), BlockReason.LOST, null);

            assertThatThrownBy(() -> service.generateOtp(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("ACTIVE");
        }

        @Test
        @DisplayName("throws BusinessException when pending OTP already exists")
        void pendingOtpExists_throws() {
            when(otpRecordRepository.countBySmartCardIdAndStatus(any(), eq(OtpStatus.PENDING)))
                    .thenReturn(1L);
            GenerateOtpRequest req = new GenerateOtpRequest(
                    activeCard.getId(), BlockReason.LOST, null);

            assertThatThrownBy(() -> service.generateOtp(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("active OTP");
        }
    }

    // ── verifyOtpAndBlock ─────────────────────────────────────
    @Nested
    @DisplayName("verifyOtpAndBlock()")
    class VerifyOtpAndBlock {

        @BeforeEach
        void mockBase() {
            when(otpRecordRepository.findById(pendingOtp.getId()))
                    .thenReturn(Optional.of(pendingOtp));
            when(operatorRepository.findByUsername("operator1"))
                    .thenReturn(Optional.of(operator));
            when(smartCardRepository.save(any())).thenReturn(activeCard);
            when(transactionRepository.save(any())).thenReturn(savedTxn);
            when(receiptRepository.save(any())).thenAnswer(inv -> {
                var r = inv.getArgument(0);
                setIdSilent(r, UUID.randomUUID());
                return r;
            });
            when(otpRecordRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        }

        @Test
        @DisplayName("blocks card on correct OTP — status becomes BLOCKED")
        void correctOtp_cardBlocked() {
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            CardBlockResponse resp = service.verifyOtpAndBlock(req, "operator1");

            ArgumentCaptor<SmartCard> captor = ArgumentCaptor.forClass(SmartCard.class);
            verify(smartCardRepository).save(captor.capture());
            assertThat(captor.getValue().getStatus()).isEqualTo(CardStatus.BLOCKED);
        }

        @Test
        @DisplayName("blocks card — transaction type is CARD_BLOCK")
        void correctOtp_transactionTypeIsBlock() {
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            service.verifyOtpAndBlock(req, "operator1");

            ArgumentCaptor<Transaction> captor = ArgumentCaptor.forClass(Transaction.class);
            verify(transactionRepository).save(captor.capture());
            assertThat(captor.getValue().getTransactionType())
                    .isEqualTo(TransactionType.CARD_BLOCK);
        }

        @Test
        @DisplayName("blocks card — OTP status becomes USED")
        void correctOtp_otpMarkedUsed() {
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            service.verifyOtpAndBlock(req, "operator1");

            assertThat(pendingOtp.getStatus()).isEqualTo(OtpStatus.USED);
        }

        @Test
        @DisplayName("receipt number starts with RCP-")
        void receiptNumberFormat() {
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            CardBlockResponse resp = service.verifyOtpAndBlock(req, "operator1");

            assertThat(resp.receiptNumber()).startsWith("RCP-");
        }

        @Test
        @DisplayName("throws BusinessException for wrong OTP code")
        void wrongOtpCode_throws() {
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "000000", BlockReason.LOST, null);

            assertThatThrownBy(() -> service.verifyOtpAndBlock(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Incorrect OTP");

            verify(smartCardRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws BusinessException for expired OTP")
        void expiredOtp_throws() {
            pendingOtp.setExpiresAt(LocalDateTime.now().minusMinutes(1));
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            assertThatThrownBy(() -> service.verifyOtpAndBlock(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("expired");
        }

        @Test
        @DisplayName("throws BusinessException for already-used OTP")
        void usedOtp_throws() {
            pendingOtp.setStatus(OtpStatus.USED);
            VerifyOtpAndBlockRequest req = new VerifyOtpAndBlockRequest(
                    pendingOtp.getId(), "123456", BlockReason.LOST, null);

            assertThatThrownBy(() -> service.verifyOtpAndBlock(req, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("already been used");
        }
    }

    // ── Helpers ───────────────────────────────────────────────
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

    private void setIdSilent(Object entity, UUID id) {
        try { setId(entity, id); } catch (Exception ignored) {}
    }
}
