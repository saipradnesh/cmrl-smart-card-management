package com.cmrl.smartcard.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Global Web MVC configuration — CORS, interceptors, message converters.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AppProperties appProperties;

    public WebConfig(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        AppProperties.CorsProperties cors = appProperties.cors();
        registry.addMapping("/**")
                .allowedOrigins(cors.allowedOrigins().split(","))
                .allowedMethods(cors.allowedMethods().split(","))
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(cors.maxAge());
    }
}
