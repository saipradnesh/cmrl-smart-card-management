package com.cmrl.smartcard.dto.shift;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ShiftCloseRequest(
    @NotNull BigDecimal actualCash,
    @Size(max = 1000) String remarks
) {}
