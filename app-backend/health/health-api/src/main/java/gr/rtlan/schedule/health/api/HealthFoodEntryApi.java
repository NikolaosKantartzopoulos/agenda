package gr.rtlan.schedule.health.api;

import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.health.dto.FillFoodEntryNutritionRequest;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;

public interface HealthFoodEntryApi {

    List<FoodEntryDto> listFoodEntries(UUID teamId);

    FoodEntryDto getFoodEntry(UUID teamId, UUID foodEntryId);

    FoodEntryDto createFoodEntry(UUID teamId, UpsertFoodEntryRequest request);

    FoodEntryDto updateFoodEntry(UUID teamId, UUID foodEntryId, UpsertFoodEntryRequest request);

    int fillFoodEntryNutrition(UUID teamId, FillFoodEntryNutritionRequest request);

    void deleteFoodEntry(UUID teamId, UUID foodEntryId);
}
