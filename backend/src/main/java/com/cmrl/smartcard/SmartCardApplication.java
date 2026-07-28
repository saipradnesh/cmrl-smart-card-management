package com.cmrl.smartcard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point for the CMRL Smart Card Management System.
 *
 * <p>This application is a demonstration replica of the Chennai Metro Rail
 * Ticket Office Machine (TOM). It does NOT integrate with any real hardware.</p>
 *
 * <p>JPA auditing is configured in {@link com.cmrl.smartcard.config.AuditConfig}.</p>
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class SmartCardApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartCardApplication.class, args);
    }
}
