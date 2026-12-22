package gr.rtlan.schedule.targets.mapper;

import gr.rtlan.schedule.targets.dto.TargetDto;
import gr.rtlan.schedule.targets.enums.TargetPeriod;
import gr.rtlan.schedule.targets.domain.Target;

import java.time.LocalDate;
import java.util.List;

public final class TargetMapper {

    private TargetMapper() {}

    public static TargetDto toDto(Target target) {
        return new TargetDto(
            target.getId(),
            target.getDescription(),
            target.getPeriod(),
            target.getEmoji(),
            List.copyOf(target.getSuccessDates()),
            target.getFailedAt()
        );
    }

    public static TargetDto toDtoFilteredByDateFrom(Target target, LocalDate from) {
        final List<LocalDate> filtered;

        if (target.getPeriod() == TargetPeriod.LONG_TERM) {
            filtered = target.getSuccessDates().stream()
                .sorted()
                .toList();
        } else {
            filtered = target.getSuccessDates().stream()
                .filter(date -> !date.isBefore(from))
                .sorted()
                .toList();
        }

        return new TargetDto(
            target.getId(),
            target.getDescription(),
            target.getPeriod(),
            target.getEmoji(),
            filtered,
            target.getFailedAt()
        );
    }
}
