package com.cmrl.smartcard.service;

import com.cmrl.smartcard.dto.shift.EosReportResponse;
import com.cmrl.smartcard.dto.shift.ShiftCloseRequest;
import com.cmrl.smartcard.dto.shift.ShiftCloseResponse;
import com.cmrl.smartcard.dto.shift.ShiftSummaryResponse;
import java.util.UUID;

public interface ShiftService {
    ShiftSummaryResponse getCurrentShift(String operatorUsername);
    ShiftSummaryResponse getShiftSummary(String operatorUsername);
    ShiftCloseResponse closeShift(ShiftCloseRequest request, String operatorUsername);
    EosReportResponse getEosReport(UUID shiftId, String operatorUsername);
}
