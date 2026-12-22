package gr.rtlan.schedule.info.api;

import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.dto.InfoSeasonsCapabilitiesDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/info/seasons")
@RequiredArgsConstructor
@Validated
@Tag(name = "Info · Seasons")
public class FruitsAndVegetablesSeasonsRestApi {

    private final InfoSeasonsApi infoSeasonsApi;

    @GetMapping("/capabilities")
    @Operation(summary = "Get seasonal produce admin capabilities for the current user")
    public InfoSeasonsCapabilitiesDto capabilities(Authentication auth) {
        String username = auth != null ? auth.getName() : null;
        return infoSeasonsApi.capabilities(username);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a fruits and vegetables season entry")
    public FruitsAndVegetablesSeasonDto create(@Valid @RequestBody FruitsAndVegetablesSeasonDto body) {
        return infoSeasonsApi.create(body);
    }

    @GetMapping
    @Operation(summary = "List all fruits and vegetables season entries")
    public List<FruitsAndVegetablesSeasonDto> getAllEntries() {
        return infoSeasonsApi.getAllEntries();
    }

    @GetMapping("/{name}")
    @Operation(summary = "Get a season entry by name")
    public FruitsAndVegetablesSeasonDto getByName(@PathVariable @NotBlank String name) {
        return infoSeasonsApi.getByName(name);
    }

    @GetMapping("/in-season-window")
    @Operation(summary = "Get annual season occurrences within the in-season window")
    public List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(
        @RequestParam(name = "windowDays", required = false, defaultValue = "15")
        @Min(1) @Max(60) int windowDays
    ) {
        return infoSeasonsApi.getInSeasonWindow(windowDays);
    }

    @PutMapping("/{name}")
    @Operation(summary = "Update a season entry by name")
    public FruitsAndVegetablesSeasonDto update(@PathVariable @NotBlank String name,
                                               @Valid @RequestBody FruitsAndVegetablesSeasonDto body) {
        return infoSeasonsApi.update(name, body);
    }

    @DeleteMapping("/{name}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a season entry by name")
    public void delete(@PathVariable @NotBlank String name) {
        infoSeasonsApi.delete(name);
    }
}
