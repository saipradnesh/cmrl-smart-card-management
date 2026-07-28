package com.cmrl.smartcard.dto.shift;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ShiftSummaryResponse(
    UUID shiftId,
    String operatorName,
    String employeeId,
    String stationName,
    String stationCode,
    LocalDateTime shiftStart,
    String shiftType,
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
    BigDecimal expectedCash
) {}
