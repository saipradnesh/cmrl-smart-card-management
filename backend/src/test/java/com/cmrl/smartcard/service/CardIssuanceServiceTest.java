package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.customer.Customer;
import com.cmrl.smartcard.domain.customer.CustomerCategory;
import com.cmrl.smartcard.domain.customer.Gender;
import com.cmrl.smartcard.domain.customer.IdType;
import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.CardType;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.domain.transaction.Transaction;
import com.cmrl.smartcard.dto.card.CardReadResponse;
import com.cmrl.smartcard.dto.card.IssueCardRequest;
import com.cmrl.smartcard.dto.card.IssueCardResponse;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.DuplicateResourceException;
import com.cmrl.smartcard.repository.CustomerRepository;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.ReceiptRepository;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.repository.TransactionRepository;
import com.cmrl.smartcard.service.impl.CardIssuanceServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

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
 * Unit tests for {@link CardIssuanceServiceImpl}.
 *
 * <p>All repository calls are mocked. Tests focus on:</p>
 * <ul>
 *   <li>Guard conditions (duplicate card number, mobile, OVD)</li>
 *   <li>Correct entity construction</li>
 *   <li>Response payload correctness</li>
 *   <li>Card read number generation</li>
 * </ul>
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("CardIssuanceService")
class CardIssuanceServiceTest {

    @Mock SmartCardRepository   smartCardRepository;
    @Mock CustomerRepository    customerRepository;
    @Mock TransactionRepository transactionRepository;
    @Mock ReceiptRepository     receiptRepository;
    @Mock OperatorRepository    operatorRepository;

    @InjectMocks CardIssuanceServiceImpl service;

    // ── Fixtures ──────────────────────────────────────────────

    private IssueCardRequest validRequest;
    private Customer         savedCustomer;
    private SmartCard        savedCard;
    private Transaction      savedTransaction;

    @BeforeEach
    void setUp() {
        validRequest = new IssueCardRequest(
                "CMRL202401010001",
                CardType.REGULAR,
                "Mr",
                "Arjun",
                "Murugan",
                "9876543210",
                Gender.MALE,
                LocalDate.of(1990, 5, 15),
                CustomerCategory.GENERAL,
                "ABCDE1234F",
                IdType.AADHAAR,
                "123456789012"
        );

        savedCustomer = new Customer();
        savedCustomer.setFirstName("Arjun");
        savedCustomer.setLastName("Murugan");
        savedCustomer.setMobileNumber("9876543210");
        savedCustomer.setIdType(IdType.AADHAAR);
        savedCustomer.setIdNumber("123456789012");
        savedCustomer.setCustomerCategory(CustomerCategory.GENERAL);
        // Simulate JPA-assigned ID
        try {
            var idField = com.cmrl.smartcard.domain.common.BaseEntity.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(savedCustomer, UUID.randomUUID());
        } catch (Exception ignored) {}

        savedCard = new SmartCard();
        savedCard.setCardNumber("CMRL202401010001");
        savedCard.setBalance(BigDecimal.ZERO);
        savedCard.setStatus(CardStatus.ACTIVE);
        savedCard.setCardType(CardType.REGULAR);
        savedCard.setIssueDate(LocalDate.now());
        savedCard.setExpiryDate(LocalDate.now().plusYears(5));
        savedCard.setHolderName("Mr Arjun Murugan");
        savedCard.setMobileNumber("9876543210");
        savedCard.setCustomer(savedCustomer);
        try {
            var idField = com.cmrl.smartcard.domain.common.BaseEntity.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(savedCard, UUID.randomUUID());
        } catch (Exception ignored) {}

        savedTransaction = new Transaction();
        savedTransaction.setReferenceNumber("TXN123456");
        savedTransaction.setTransactionTime(java.time.LocalDateTime.now());
        try {
            var idField = com.cmrl.smartcard.domain.common.BaseEntity.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(savedTransaction, UUID.randomUUID());
        } catch (Exception ignored) {}
    }

    // ── readCard ──────────────────────────────────────────────

    @Nested
    @DisplayName("readCard()")
    class ReadCard {

        @Test
        @DisplayName("returns a non-null card reference number with CMRL prefix")
        void readCard_returnsValidReference() {
            when(smartCardRepository.existsByCardNumber(anyString())).thenReturn(false);

            CardReadResponse response = service.readCard();

            assertThat(response.cardReferenceNumber())
                    .isNotBlank()
                    .startsWith("CMRL");
            assertThat(response.readAt()).isNotBlank();
        }

        @Test
        @DisplayName("regenerates if first candidate collides")
        void readCard_regeneratesOnCollision() {
            // First call → collision, second → unique
            when(smartCardRepository.existsByCardNumber(anyString()))
                    .thenReturn(true)
                    .thenReturn(false);

            CardReadResponse response = service.readCard();

            assertThat(response.cardReferenceNumber()).startsWith("CMRL");
        }
    }

    // ── issueCard ─────────────────────────────────────────────

    @Nested
    @DisplayName("issueCard()")
    class IssueCard {

        @BeforeEach
        void mockHappyPath() {
            when(smartCardRepository.existsByCardNumber(validRequest.cardReferenceNumber()))
                    .thenReturn(false);
            when(customerRepository.existsByMobileNumber(validRequest.mobileNumber()))
                    .thenReturn(false);
            when(customerRepository.existsByIdNumber(validRequest.ovdNumber()))
                    .thenReturn(false);
            when(customerRepository.save(any(Customer.class))).thenReturn(savedCustomer);
            when(smartCardRepository.save(any(SmartCard.class))).thenReturn(savedCard);
            when(transactionRepository.save(any(Transaction.class))).thenReturn(savedTransaction);
            when(receiptRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
            when(operatorRepository.findByUsername(anyString())).thenReturn(Optional.empty());
        }

        @Test
        @DisplayName("issues card successfully — response contains correct card number")
        void issueCard_success_cardNumberMatches() {
            IssueCardResponse response = service.issueCard(validRequest, "operator1");

            assertThat(response.cardNumber()).isEqualTo("CMRL202401010001");
        }

        @Test
        @DisplayName("issues card successfully — status is ACTIVE")
        void issueCard_success_statusIsActive() {
            IssueCardResponse response = service.issueCard(validRequest, "operator1");

            assertThat(response.cardStatus()).isEqualTo(CardStatus.ACTIVE);
        }

        @Test
        @DisplayName("issues card successfully — balance is zero")
        void issueCard_success_balanceIsZero() {
            IssueCardResponse response = service.issueCard(validRequest, "operator1");

            assertThat(response.balance()).isEqualByComparingTo(BigDecimal.ZERO);
        }

        @Test
        @DisplayName("issues card successfully — receipt number is generated")
        void issueCard_success_receiptNumberNotBlank() {
            IssueCardResponse response = service.issueCard(validRequest, "operator1");

            assertThat(response.receiptNumber()).isNotBlank().startsWith("RCP-");
        }

        @Test
        @DisplayName("issues card successfully — holder name is built from title+first+last")
        void issueCard_success_holderNameBuiltCorrectly() {
            // Captures what was passed to smartCardRepository.save
            ArgumentCaptor<SmartCard> cardCaptor = ArgumentCaptor.forClass(SmartCard.class);
            service.issueCard(validRequest, "operator1");
            verify(smartCardRepository).save(cardCaptor.capture());

            assertThat(cardCaptor.getValue().getHolderName()).isEqualTo("Mr Arjun Murugan");
        }

        @Test
        @DisplayName("issues card successfully — customer saved with correct mobile")
        void issueCard_success_customerSavedWithMobile() {
            ArgumentCaptor<Customer> customerCaptor = ArgumentCaptor.forClass(Customer.class);
            service.issueCard(validRequest, "operator1");
            verify(customerRepository).save(customerCaptor.capture());

            assertThat(customerCaptor.getValue().getMobileNumber()).isEqualTo("9876543210");
        }

        @Test
        @DisplayName("issues card successfully — transaction type is CARD_ISSUANCE")
        void issueCard_success_transactionTypeIsIssuance() {
            ArgumentCaptor<Transaction> txnCaptor = ArgumentCaptor.forClass(Transaction.class);
            service.issueCard(validRequest, "operator1");
            verify(transactionRepository).save(txnCaptor.capture());

            assertThat(txnCaptor.getValue().getTransactionType())
                    .isEqualTo(com.cmrl.smartcard.domain.transaction.TransactionType.CARD_ISSUANCE);
        }

        // ── Guard tests ───────────────────────────────────────

        @Test
        @DisplayName("throws DuplicateResourceException when card number already exists")
        void issueCard_duplicateCardNumber_throws() {
            when(smartCardRepository.existsByCardNumber(validRequest.cardReferenceNumber()))
                    .thenReturn(true);

            assertThatThrownBy(() -> service.issueCard(validRequest, "operator1"))
                    .isInstanceOf(DuplicateResourceException.class)
                    .hasMessageContaining("CMRL202401010001");

            verify(customerRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws BusinessException when mobile number already registered")
        void issueCard_duplicateMobile_throws() {
            when(smartCardRepository.existsByCardNumber(anyString())).thenReturn(false);
            when(customerRepository.existsByMobileNumber(validRequest.mobileNumber()))
                    .thenReturn(true);

            assertThatThrownBy(() -> service.issueCard(validRequest, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("9876543210");

            verify(customerRepository, never()).save(any());
        }

        @Test
        @DisplayName("throws BusinessException when OVD number already registered")
        void issueCard_duplicateOvd_throws() {
            when(smartCardRepository.existsByCardNumber(anyString())).thenReturn(false);
            when(customerRepository.existsByMobileNumber(anyString())).thenReturn(false);
            when(customerRepository.existsByIdNumber(validRequest.ovdNumber()))
                    .thenReturn(true);

            assertThatThrownBy(() -> service.issueCard(validRequest, "operator1"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("123456789012");
        }
    }
}
