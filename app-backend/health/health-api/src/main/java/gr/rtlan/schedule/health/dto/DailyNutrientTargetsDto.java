package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.Positive;

public record DailyNutrientTargetsDto(
    @Positive BigDecimal sodiumMilligrams,
    @Positive BigDecimal saturatedFatGrams,
    @Positive BigDecimal addedSugarsGrams,
    @Positive BigDecimal fiberGrams,
    @Positive BigDecimal potassiumMilligrams,
    @Positive BigDecimal magnesiumMilligrams
) {}
