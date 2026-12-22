package gr.rtlan.schedule.finances.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SubcategoryCreateRequest(
    @NotBlank @Size(max = 128) String displayName,
    @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "hexColor must match #RRGGBB")
    String hexColor,
    @JsonProperty("userUsername") String ownerUsername
) {}
