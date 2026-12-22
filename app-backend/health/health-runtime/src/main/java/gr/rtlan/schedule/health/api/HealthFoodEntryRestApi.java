package gr.rtlan.schedule.health.api;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.health.dto.FillFoodEntryNutritionRequest;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/health/food-entries")
@RequiredArgsConstructor
@Tag(name = "Health · Food Entries")
public class HealthFoodEntryRestApi {

    private final HealthFoodEntryApi healthFoodEntryApi;

    @GetMapping
    @Operation(summary = "List team food entries")
    public List<FoodEntryDto> list(@ActiveTeamId UUID teamId) {
        return healthFoodEntryApi.listFoodEntries(teamId);
    }

    @GetMapping("/{foodEntryId}")
    @Operation(summary = "Get a team food entry")
    public FoodEntryDto get(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID foodEntryId
    ) {
        return healthFoodEntryApi.getFoodEntry(teamId, foodEntryId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a team food entry")
    public FoodEntryDto create(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody UpsertFoodEntryRequest request
    ) {
        return healthFoodEntryApi.createFoodEntry(teamId, request);
    }

    @PutMapping("/{foodEntryId}")
    @Operation(summary = "Update a team food entry")
    public FoodEntryDto update(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID foodEntryId,
        @Valid @RequestBody UpsertFoodEntryRequest request
    ) {
        return healthFoodEntryApi.updateFoodEntry(teamId, foodEntryId, request);
    }

    @PatchMapping("/nutrition-details")
    @Operation(summary = "Fill missing nutrition details for team food entries")
    public int fillNutrition(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody FillFoodEntryNutritionRequest request
    ) {
        return healthFoodEntryApi.fillFoodEntryNutrition(teamId, request);
    }

    @DeleteMapping("/{foodEntryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a team food entry")
    public void delete(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID foodEntryId
    ) {
        healthFoodEntryApi.deleteFoodEntry(teamId, foodEntryId);
    }
}
