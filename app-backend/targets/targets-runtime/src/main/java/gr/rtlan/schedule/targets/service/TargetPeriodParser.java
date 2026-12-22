package gr.rtlan.schedule.targets.service;

import gr.rtlan.schedule.targets.enums.TargetPeriod;
import gr.rtlan.schedule.targets.error.TargetsApplicationError;
import gr.rtlan.schedule.targets.exception.TargetsException;
import org.springframework.util.StringUtils;

import java.util.Locale;

public final class TargetPeriodParser {

    private TargetPeriodParser() {}

    public static TargetPeriod mapPeriod(String raw) {
        if (!StringUtils.hasText(raw)) {
            return null;
        }
        String normalized = raw.trim().toUpperCase(Locale.ROOT);
        return switch (normalized) {
            case "DAILY" -> TargetPeriod.DAILY;
            case "WEEKLY" -> TargetPeriod.WEEKLY;
            case "LONGTERM", "LONG_TERM", "LONG-TERM" -> TargetPeriod.LONG_TERM;
            default -> throw new TargetsException(
                TargetsApplicationError.TARGET_PERIOD_INVALID,
                "Unknown period: " + raw + " (expected daily|longterm)"
            );
        };
    }

    public static TargetPeriod requirePeriod(String raw) {
        TargetPeriod period = mapPeriod(raw);
        if (period == null) {
            throw new TargetsException(TargetsApplicationError.TARGET_PERIOD_REQUIRED);
        }
        return period;
    }

    public static TargetPeriod requireActivePeriod(String raw) {
        TargetPeriod period = requirePeriod(raw);
        if (period == TargetPeriod.WEEKLY) {
            throw new TargetsException(TargetsApplicationError.TARGET_WEEKLY_UNSUPPORTED);
        }
        return period;
    }
}
