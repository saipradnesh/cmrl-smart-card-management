package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.dto.shift.ShiftCloseRequest;
import com.cmrl.smartcard.dto.shift.ShiftCloseResponse;
import com.cmrl.smartcard.dto.shift.ShiftSummaryResponse;
import com.cmrl.smartcard.service.ShiftService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ShiftController.class)
@AutoConfigureMockMvc
@DisplayName("ShiftController Integration Tests")
class ShiftControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private ShiftService shiftService;

    @Test
    @WithMockUser(username = "operator1")
    @DisplayName("GET /v1/shifts/current/summary — Should return summary for logged-in operator")
    void shouldReturnCurrentShiftSummary() throws Exception {
        ShiftSummaryResponse summary = new ShiftSummaryResponse(
                UUID.randomUUID(), "Priya Rajan", "EMP123", "High Court", "HMS",
                LocalDateTime.now(), "MORNING", 0, 0, 0, 0, 0, 0,
                BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, new BigDecimal("1000.00")
        );

        when(shiftService.getShiftSummary("operator1")).thenReturn(summary);

        mockMvc.perform(get("/v1/shifts/current/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.operatorName").value("Priya Rajan"));
    }

    @Test
    @WithMockUser(username = "operator1")
    @DisplayName("POST /v1/shifts/current/close — Should close shift successfully")
    void shouldCloseShift() throws Exception {
        ShiftCloseResponse closeResponse = new ShiftCloseResponse(
                UUID.randomUUID(), "Priya Rajan", "High Court",
                LocalDateTime.now(), LocalDateTime.now(), 0, 0, 0, 0, 0, 0,
                BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO,
                new BigDecimal("1000.00"), new BigDecimal("1000.00"), BigDecimal.ZERO, null, LocalDateTime.now()
        );

        when(shiftService.closeShift(any(), any())).thenReturn(closeResponse);

        ShiftCloseRequest request = new ShiftCloseRequest(new BigDecimal("1000.00"), null);

        mockMvc.perform(post("/v1/shifts/current/close")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
