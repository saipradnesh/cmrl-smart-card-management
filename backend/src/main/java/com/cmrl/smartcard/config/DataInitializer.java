package com.cmrl.smartcard.config;
import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.domain.operator.OperatorRole;
import com.cmrl.smartcard.domain.station.Station;
import com.cmrl.smartcard.repository.OperatorRepository;
import com.cmrl.smartcard.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Dev/demo data initializer — ensures seed operator passwords are valid BCrypt
 * hashes so that demo logins work without manually generating hashes.
 *
 * <p>Runs on all profiles to support both postgres development and local SQLite production.</p>
 *
 * <p>The demo password for all seed operators is: {@code Admin@1234}</p>
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private static final String DEMO_PASSWORD    = "Admin@1234";

    private final OperatorRepository operatorRepository;
    private final StationRepository  stationRepository;
    private final PasswordEncoder    passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("DataInitializer: checking/seeding operator accounts...");

        if (operatorRepository.count() == 0) {
            log.info("DataInitializer: operators table is empty, seeding default accounts...");
            
            Station hms = stationRepository.findByStationCode("HMS").orElse(null);
            Station pkm = stationRepository.findByStationCode("PKM").orElse(null);

            Operator admin = new Operator();
            admin.setEmployeeId("EMP001");
            admin.setUsername("admin");
            admin.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
            admin.setFullName("System Administrator");
            admin.setRole(OperatorRole.ADMIN);
            admin.setIsActive(true);
            operatorRepository.save(admin);

            Operator supervisor = new Operator();
            supervisor.setEmployeeId("EMP002");
            supervisor.setUsername("supervisor");
            supervisor.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
            supervisor.setFullName("Station Supervisor");
            supervisor.setRole(OperatorRole.STATION_SUPERVISOR);
            supervisor.setAssignedStation(hms);
            supervisor.setIsActive(true);
            operatorRepository.save(supervisor);

            Operator operator1 = new Operator();
            operator1.setEmployeeId("EMP003");
            operator1.setUsername("operator1");
            operator1.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
            operator1.setFullName("Priya Rajan");
            operator1.setRole(OperatorRole.STATION_OPERATOR);
            operator1.setAssignedStation(hms);
            operator1.setIsActive(true);
            operatorRepository.save(operator1);

            Operator operator2 = new Operator();
            operator2.setEmployeeId("EMP004");
            operator2.setUsername("operator2");
            operator2.setPasswordHash(passwordEncoder.encode(DEMO_PASSWORD));
            operator2.setFullName("Karthik Selvam");
            operator2.setRole(OperatorRole.STATION_OPERATOR);
            operator2.setAssignedStation(pkm);
            operator2.setIsActive(true);
            operatorRepository.save(operator2);

            log.info("DataInitializer: default operator accounts seeded successfully.");
        } else {
            operatorRepository.findAll().forEach(operator -> {
                String hash = operator.getPasswordHash();
                if (hash == null || (!hash.startsWith("$2a$") && !hash.startsWith("$2b$"))) {
                    String newHash = passwordEncoder.encode(DEMO_PASSWORD);
                    operator.setPasswordHash(newHash);
                    operatorRepository.save(operator);
                    log.info("DataInitializer: re-hashed password for operator '{}'",
                             operator.getUsername());
                }
            });
        }

        log.info("DataInitializer: operator check complete.");
    }
}
