package gr.rtlan.schedule.health.mapper;

import java.util.UUID;

import gr.rtlan.schedule.health.domain.FoodEntry;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;

public final class FoodEntryMapper {

    private FoodEntryMapper() {}

    public static FoodEntryDto toResponse(FoodEntry entity) {
        return new FoodEntryDto(
            entity.getUuid(),
            entity.getTitle(),
            entity.getEmoji(),
            entity.getNotes(),
            toDtoBody(entity.getBody())
        );
    }

    public static FoodEntry newEntity(UUID teamId, UpsertFoodEntryRequest request) {
        var entity = new FoodEntry();
        entity.setUuid(UUID.randomUUID());
        entity.setTeamId(teamId);
        apply(entity, request);
        return entity;
    }

    public static void apply(FoodEntry entity, UpsertFoodEntryRequest request) {
        entity.setTitle(request.title().trim());
        entity.setEmoji(request.emoji().trim());
        entity.setNotes(cleanNotes(request.notes()));
        var body = toDomainBody(request.body());
        if (body.getDetails() == null && entity.getBody() != null) {
            body.setDetails(entity.getBody().getDetails());
        }
        entity.setBody(body);
    }

    private static String cleanNotes(String notes) {
        if (notes == null || notes.isBlank()) {
            return null;
        }
        return notes.trim();
    }

    private static gr.rtlan.schedule.health.dto.FoodEntryBody toDtoBody(
        gr.rtlan.schedule.health.domain.FoodEntryBody body
    ) {
        return new gr.rtlan.schedule.health.dto.FoodEntryBody(
            body.getKcal(),
            body.getProtein(),
            body.getCarbs(),
            body.getFat(),
            body.getFiber(),
            body.getDetails()
        );
    }

    private static gr.rtlan.schedule.health.domain.FoodEntryBody toDomainBody(
        gr.rtlan.schedule.health.dto.FoodEntryBody body
    ) {
        return new gr.rtlan.schedule.health.domain.FoodEntryBody(
            body.kcal(),
            body.protein(),
            body.carbs(),
            body.fat(),
            body.fiber(),
            body.details()
        );
    }
}
