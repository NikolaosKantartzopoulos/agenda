package gr.rtlan.schedule.health.validator;

import java.time.LocalDate;
import java.util.UUID;

public record UniqueHealthDailyLogContext(UUID teamId, String username, LocalDate logDate) {}
