package com.cmrl.smartcard.service.impl;

import com.cmrl.smartcard.domain.station.MetroLine;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.exception.ResourceNotFoundException;
import com.cmrl.smartcard.repository.StationRepository;
import com.cmrl.smartcard.service.StationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Implementation of {@link StationService} — station reference data.
 */
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
@Slf4j
public class StationServiceImpl implements StationService {

    private final StationRepository stationRepository;

    @Override
    public List<Station> findAll() {
        return stationRepository.findByIsActiveTrueOrderByLineAscSequenceNumberAsc();
    }

    @Override
    public Station findById(UUID id) {
        return stationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", id.toString()));
    }

    @Override
    public Station findByCode(String stationCode) {
        return stationRepository.findByStationCode(stationCode)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Station", "stationCode", stationCode));
    }

    @Override
    public List<Station> findByLine(MetroLine line) {
        return stationRepository.findByLineOrderBySequenceNumber(line);
    }
}
