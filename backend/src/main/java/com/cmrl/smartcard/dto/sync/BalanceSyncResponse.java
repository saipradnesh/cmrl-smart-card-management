package com.cmrl.smartcard.dto.sync;

import com.cmrl.smartcard.domain.smartcard.CardType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Returned after a successful balance synchronisation.
 */
public record BalanceSyncResponse(
        UUID          cardId,
        String        cardNumber,
        CardType      cardType,
        String        holderName,
        String        mobileNumber,

        BigDecimal    previousChipBalance,
        BigDecimal    newChipBalance,
        BigDecimal    previousHostBalance,
        BigDecimal    newHostBalance,
        BigDecimal    transferredAmount,

        UUID          transactionId,
        String        referenceNumber,
        LocalDateTime transactionTime,

        String        receiptNumber,
        String        operatorName,
        String        stationName
) {}
