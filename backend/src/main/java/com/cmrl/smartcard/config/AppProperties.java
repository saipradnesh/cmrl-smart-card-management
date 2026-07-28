package com.cmrl.smartcard.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Strongly-typed binding for application-level custom properties
 * prefixed with {@code app.*} in application.properties.
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String version,
        String description,
        CorsProperties cors
) {

    public record CorsProperties(
            String allowedOrigins,
            String allowedMethods,
            long maxAge
    ) {}
}
