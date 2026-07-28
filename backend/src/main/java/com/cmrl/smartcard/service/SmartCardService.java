package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.smartcard.CardStatus;
import com.cmrl.smartcard.dto.common.PagedResponse;
import com.cmrl.smartcard.dto.smartcard.SmartCardRequestDto;
import com.cmrl.smartcard.dto.smartcard.SmartCardResponseDto;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

/**
 * Service contract for Smart Card management operations.
 */
public interface SmartCardService {

    SmartCardResponseDto issueCard(SmartCardRequestDto request);

    SmartCardResponseDto findById(UUID id);

    SmartCardResponseDto findByCardNumber(String cardNumber);

    PagedResponse<SmartCardResponseDto> findAll(Pageable pageable);

    PagedResponse<SmartCardResponseDto> findByStatus(CardStatus status, Pageable pageable);

    SmartCardResponseDto updateCard(UUID id, SmartCardRequestDto request);

    SmartCardResponseDto updateStatus(UUID id, CardStatus newStatus);

    void blockCard(UUID id, String reason);

    void unblockCard(UUID id);
}
