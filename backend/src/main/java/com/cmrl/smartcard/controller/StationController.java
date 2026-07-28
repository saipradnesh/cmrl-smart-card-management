package com.cmrl.smartcard.controller;

import com.cmrl.smartcard.domain.station.MetroLine;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.dto.common.ApiResponse;
import com.cmrl.smartcard.service.StationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for station reference data.
 *
 * <p>Base path: {@code /api/v1/stations}</p>
 */
@RestController
@RequestMapping("/v1/stations")
@RequiredArgsConstructor
@Tag(name = "Stations", description = "CMRL metro station reference data")
public class StationController {

    private final StationService stationService;

    @GetMapping
    @Operation(summary = "List all stations")
    public ResponseEntity<ApiResponse<List<Station>>> listAll() {
        return ResponseEntity.ok(ApiResponse.ok(stationService.findAll()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get station by ID")
    public ResponseEntity<ApiResponse<Station>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(stationService.findById(id)));
    }

    @GetMapping("/code/{stationCode}")
    @Operation(summary = "Get station by code")
    public ResponseEntity<ApiResponse<Station>> getByCode(@PathVariable String stationCode) {
        return ResponseEntity.ok(ApiResponse.ok(stationService.findByCode(stationCode)));
    }

    @GetMapping("/line")
    @Operation(summary = "List stations by metro line")
    public ResponseEntity<ApiResponse<List<Station>>> getByLine(@RequestParam MetroLine line) {
        return ResponseEntity.ok(ApiResponse.ok(stationService.findByLine(line)));
    }
}
