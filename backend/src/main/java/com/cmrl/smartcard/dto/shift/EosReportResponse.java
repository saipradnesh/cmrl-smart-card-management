package com.cmrl.smartcard.dto.shift;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record EosReportResponse(
    UUID shiftId,
    UUID reportId,
    String operatorName,
    String employeeId,
    String stationName,
    String stationCode,
    LocalDateTime shiftStart,
    LocalDateTime shiftEnd,
    String shiftType,
    String shiftStatus,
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
