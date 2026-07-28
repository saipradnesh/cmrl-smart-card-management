package com.cmrl.smartcard.dto.analysis;

import com.cmrl.smartcard.domain.adjustment.AdjustmentStatus;
import com.cmrl.smartcard.domain.adjustment.AdjustmentType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Response returned after a successful card adjustment.
 */
public record AdjustmentResponse(
        UUID             adjustmentId,
        String           cardNumber,
        String           holderName,
        AdjustmentType   adjustmentType,
        BigDecimal       amount,
        BigDecimal       balanceBefore,
        BigDecimal       balanceAfter,
        BigDecimal       newBalance,
        AdjustmentStatus status,
        String           reason,
        String           referenceTicket,
        String           operatorName,
        LocalDateTime    adjustmentTime
) {}
