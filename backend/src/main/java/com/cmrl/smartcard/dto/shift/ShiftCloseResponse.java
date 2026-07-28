package com.cmrl.smartcard.dto.shift;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ShiftCloseResponse(
    UUID shiftId,
    String operatorName,
    String stationName,
    LocalDateTime shiftStart,
    LocalDateTime shiftEnd,
    int cardsIssued,
    int recharges,
    int blocks,
    int replacements,
    int balanceSyncs,
    int totalTransactions,
    BigDecimal totalCash,
    BigDecimal totalUpi,
    BigDecimal totalCard,
    BigDecimal grandTotal,
    BigDecimal expectedCash,
    BigDecimal actualCash,
    BigDecimal cashDifference,
    String remarks,
    LocalDateTime reportGeneratedAt
) {}
