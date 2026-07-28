package com.cmrl.smartcard.repository;

import com.cmrl.smartcard.domain.station.MetroLine;
import com.cmrl.smartcard.domain.station.Station;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for {@link Station} persistence operations.
 */
@Repository
public interface StationRepository extends JpaRepository<Station, UUID> {

    Optional<Station> findByStationCode(String stationCode);

    boolean existsByStationCode(String stationCode);

    List<Station> findByLineOrderBySequenceNumber(MetroLine line);

    List<Station> findByIsActiveTrueOrderByLineAscSequenceNumberAsc();

    List<Station> findByIsInterchangeTrue();

    Optional<Station> findByStationNameIgnoreCase(String stationName);

    /** All interchange stations sorted by line and sequence. */
    @Query("SELECT s FROM Station s WHERE s.isInterchange = true ORDER BY s.line, s.sequenceNumber")
    List<Station> findAllInterchangeStations();
}
