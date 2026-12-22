package gr.rtlan.schedule.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import gr.rtlan.schedule.common.validators.ValidTimezone;

public record SignupRequestDto(
    @NotBlank
    @Size(max = 32)
    String username,

    @NotBlank
    @Size(min = 6, max = 16)
    String password,

    @Size(max = 80)
    String displayName,

    @Email
    @Size(max = 254)
    String email,

    @NotBlank
    @ValidTimezone
    String timezone
) {}
