package com.cmrl.smartcard.dto.smartcard;

import com.cmrl.smartcard.domain.smartcard.CardType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * DTO for creating or updating a Smart Card.
 */
public record SmartCardRequestDto(

        @NotBlank(message = "Holder name is required")
        @Size(max = 150, message = "Holder name must not exceed 150 characters")
        String holderName,

        @NotNull(message = "Card type is required")
        CardType cardType,

        @NotNull(message = "Expiry date is required")
        LocalDate expiryDate,

        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian mobile number")
        String mobileNumber,

        @Email(message = "Invalid email address")
        @Size(max = 150)
        String email
) {}
