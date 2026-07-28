package com.cmrl.smartcard.service;

import com.cmrl.smartcard.domain.station.MetroLine;
import com.cmrl.smartcard.domain.station.Station;

import java.util.List;
import java.util.UUID;

/**
 * Service contract for Station reference data operations.
 */
public interface StationService {

    List<Station> findAll();

    Station findById(UUID id);

    Station findByCode(String stationCode);

    List<Station> findByLine(MetroLine line);
}
