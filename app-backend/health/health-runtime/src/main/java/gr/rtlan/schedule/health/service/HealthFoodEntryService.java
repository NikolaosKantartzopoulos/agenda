package gr.rtlan.schedule.health.service;

import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.health.dto.FillFoodEntryNutritionRequest;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;

public interface HealthFoodEntryService {

    List<FoodEntryDto> list(UUID teamId);

    FoodEntryDto get(UUID teamId, UUID foodEntryId);

    FoodEntryDto create(UUID teamId, UpsertFoodEntryRequest request);

    FoodEntryDto update(UUID teamId, UUID foodEntryId, UpsertFoodEntryRequest request);

    int fillNutrition(UUID teamId, FillFoodEntryNutritionRequest request);

    void delete(UUID teamId, UUID foodEntryId);
}
