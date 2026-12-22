package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.PositiveOrZero;

public record FoodEntryNutritionDetails(
    @PositiveOrZero BigDecimal totalSugarsGrams,
    @PositiveOrZero BigDecimal addedSugarsGrams,
    @PositiveOrZero BigDecimal saturatedFatGrams,
    @PositiveOrZero BigDecimal transFatGrams,
    @PositiveOrZero BigDecimal monounsaturatedFatGrams,
    @PositiveOrZero BigDecimal polyunsaturatedFatGrams,
    @PositiveOrZero BigDecimal sodiumMilligrams,
    @PositiveOrZero BigDecimal potassiumMilligrams,
    @PositiveOrZero BigDecimal calciumMilligrams,
    @PositiveOrZero BigDecimal magnesiumMilligrams,
    @PositiveOrZero BigDecimal ironMilligrams,
    @PositiveOrZero BigDecimal vitaminDMicrograms
) {}
