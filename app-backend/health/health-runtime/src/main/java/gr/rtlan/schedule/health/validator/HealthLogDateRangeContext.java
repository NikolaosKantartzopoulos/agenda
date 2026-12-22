package gr.rtlan.schedule.health.validator;

import java.time.LocalDate;

public record HealthLogDateRangeContext(LocalDate from, LocalDate to) {}
