package gr.rtlan.schedule.health.util;

import java.time.Duration;

public final class DurationFormat {

    private DurationFormat() {}

    public static String toHhMmSs(Duration duration) {
        if (duration == null) {
            return null;
        }
        long totalSeconds = duration.getSeconds();
        long hours = totalSeconds / 3600;
        long minutes = (totalSeconds % 3600) / 60;
        long seconds = totalSeconds % 60;
        return String.format("%02d:%02d:%02d", hours, minutes, seconds);
    }

    public static Duration fromHhMmSs(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String[] parts = value.trim().split(":");
        if (parts.length != 3) {
            throw new IllegalArgumentException("Expected duration format HH:MM:SS, got: " + value);
        }
        long hours = Long.parseLong(parts[0]);
        long minutes = Long.parseLong(parts[1]);
        long seconds = Long.parseLong(parts[2]);
        return Duration.ofSeconds(hours * 3600 + minutes * 60 + seconds);
    }
}
