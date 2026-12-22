package gr.rtlan.schedule.health.validator;

import java.time.LocalDate;

public record HealthDailyLogPathDateContext(LocalDate pathDate, LocalDate bodyDate) {}
