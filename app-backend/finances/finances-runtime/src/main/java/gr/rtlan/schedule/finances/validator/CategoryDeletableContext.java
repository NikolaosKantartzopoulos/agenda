package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record CategoryDeletableContext(UUID categoryId, UUID teamId) {}
