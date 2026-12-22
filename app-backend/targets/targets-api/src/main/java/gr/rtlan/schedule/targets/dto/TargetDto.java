package gr.rtlan.schedule.targets.dto;

import gr.rtlan.schedule.targets.enums.TargetPeriod;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record TargetDto(
    UUID id,
    String description,
    TargetPeriod period,
    String emoji,
    List<LocalDate> successDates,
    LocalDateTime failedAt
) {}
