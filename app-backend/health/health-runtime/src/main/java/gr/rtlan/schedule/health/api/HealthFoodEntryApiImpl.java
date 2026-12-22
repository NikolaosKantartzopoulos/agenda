package gr.rtlan.schedule.health.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.health.dto.FillFoodEntryNutritionRequest;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;
import gr.rtlan.schedule.health.service.HealthFoodEntryService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class HealthFoodEntryApiImpl implements HealthFoodEntryApi {

    private final HealthFoodEntryService healthFoodEntryService;

    @Override
    public List<FoodEntryDto> listFoodEntries(UUID teamId) {
        return healthFoodEntryService.list(teamId);
    }

    @Override
    public FoodEntryDto getFoodEntry(UUID teamId, UUID foodEntryId) {
        return healthFoodEntryService.get(teamId, foodEntryId);
    }

    @Override
    public FoodEntryDto createFoodEntry(UUID teamId, UpsertFoodEntryRequest request) {
        return healthFoodEntryService.create(teamId, request);
    }

    @Override
    public FoodEntryDto updateFoodEntry(UUID teamId, UUID foodEntryId, UpsertFoodEntryRequest request) {
        return healthFoodEntryService.update(teamId, foodEntryId, request);
    }

    @Override
    public int fillFoodEntryNutrition(UUID teamId, FillFoodEntryNutritionRequest request) {
        return healthFoodEntryService.fillNutrition(teamId, request);
    }

    @Override
    public void deleteFoodEntry(UUID teamId, UUID foodEntryId) {
        healthFoodEntryService.delete(teamId, foodEntryId);
    }
}
