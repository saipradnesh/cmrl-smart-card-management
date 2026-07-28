package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.domain.smartcard.SmartCard;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.smartcard.SmartCardRequestDto;
import com.cmrl.smartcard.dto.smartcard.SmartCardResponseDto;
import com.cmrl.smartcard.exception.BusinessException;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.SmartCardRepository;
import com.cmrl.smartcard.service.SmartCardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Implementation of {@link SmartCardService} — card listing and lifecycle.
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class SmartCardServiceImpl implements SmartCardService {

    private final SmartCardRepository smartCardRepository;

    @Override
    public SmartCardResponseDto issueCard(SmartCardRequestDto request) {
        log.info("Legacy issueCard call — delegating to CardIssuanceService");
        throw new UnsupportedOperationException(
                "Use POST /v1/cards/issue (CardIssuanceController) instead.");
    }

    @Override
    @Transactional(readOnly = true)
    public SmartCardResponseDto findById(UUID id) {
        SmartCard card = smartCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SmartCard", "id", id.toString()));
        return toDto(card);
    }

    @Override
    @Transactional(readOnly = true)
    public SmartCardResponseDto findByCardNumber(String cardNumber) {
        SmartCard card = smartCardRepository.findByCardNumber(cardNumber)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "SmartCard", "cardNumber", cardNumber));
        return toDto(card);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<SmartCardResponseDto> findAll(Pageable pageable) {
        Page<SmartCardResponseDto> page = smartCardRepository.findAll(pageable).map(this::toDto);
        return PagedResponse.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<SmartCardResponseDto> findByStatus(CardStatus status, Pageable pageable) {
        Page<SmartCardResponseDto> page =
                smartCardRepository.findByStatus(status, pageable).map(this::toDto);
        return PagedResponse.from(page);
    }

    @Override
    public SmartCardResponseDto updateCard(UUID id, SmartCardRequestDto request) {
        SmartCard card = smartCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SmartCard", "id", id.toString()));
        card.setHolderName(request.holderName());
        card.setCardType(request.cardType());
        card.setExpiryDate(request.expiryDate());
        card.setMobileNumber(request.mobileNumber());
        card.setEmail(request.email());
        return toDto(smartCardRepository.save(card));
    }

    @Override
    public SmartCardResponseDto updateStatus(UUID id, CardStatus newStatus) {
        SmartCard card = smartCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SmartCard", "id", id.toString()));
        card.setStatus(newStatus);
        return toDto(smartCardRepository.save(card));
    }

    @Override
    public void blockCard(UUID id, String reason) {
        SmartCard card = smartCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SmartCard", "id", id.toString()));
        if (card.getStatus() == CardStatus.BLOCKED) {
            throw new BusinessException("ALREADY_BLOCKED", "Card is already blocked.");
        }
        card.setStatus(CardStatus.BLOCKED);
        smartCardRepository.save(card);
        log.info("Card {} blocked — reason: {}", card.getCardNumber(), reason);
    }

    @Override
    public void unblockCard(UUID id) {
        SmartCard card = smartCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SmartCard", "id", id.toString()));
        if (card.getStatus() != CardStatus.BLOCKED) {
            throw new BusinessException("NOT_BLOCKED",
                    "Card is not BLOCKED — current status: " + card.getStatus());
        }
        card.setStatus(CardStatus.ACTIVE);
        smartCardRepository.save(card);
        log.info("Card {} unblocked", card.getCardNumber());
    }

    // ── Mapper ────────────────────────────────────────────────

    private SmartCardResponseDto toDto(SmartCard c) {
        return new SmartCardResponseDto(
                c.getId(), c.getCardNumber(), c.getHolderName(),
                c.getBalance(), c.getStatus(), c.getCardType(),
                c.getIssueDate(), c.getExpiryDate(),
                c.getMobileNumber(), c.getEmail(),
                c.getCreatedAt(), c.getUpdatedAt()
        );
    }
}
