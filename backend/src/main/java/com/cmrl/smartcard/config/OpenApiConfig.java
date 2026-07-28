package com.cmrl.smartcard.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * OpenAPI / Swagger UI configuration.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI cmrlOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CMRL Smart Card Management API")
                        .description(
                                "REST API for the Chennai Metro Rail Smart Card Management System. " +
                                "Demonstration replica of the Ticket Office Machine (TOM). " +
                                "No real hardware integration.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CMRL Technology Team")
                                .email("tech@cmrl.example.com"))
                        .license(new License()
                                .name("MIT")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server().url("http://localhost:8080/api").description("Local Development"),
                        new Server().url("https://api.cmrl-demo.example.com/api").description("Demo Environment")
                ))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("JWT access token — obtain from POST /v1/auth/login")));
    }
}
