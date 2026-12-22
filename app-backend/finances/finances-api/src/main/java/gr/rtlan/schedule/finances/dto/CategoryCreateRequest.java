package gr.rtlan.schedule.finances.dto;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryCreateRequest(
    @NotBlank @Size(max = 128) String displayName,
    @NotNull EconomicTransactionType transactionType,
    @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "hexColor must match #RRGGBB")
    String hexColor
) {}
