package gr.rtlan.schedule.targets.converter;

import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Slf4j
public final class JsonDateUtils {

    private static final JsonMapper MAPPER = JsonMapper.builder().build();

    private JsonDateUtils() {
    }

    public static List<LocalDate> parseDates(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            LocalDate[] arr = MAPPER.readValue(json, LocalDate[].class);
            return Arrays.asList(arr);
        } catch (Exception ex) {
            LOG.warn("Failed to parse target dates JSON, returning empty list: {}", ex.getMessage());
            return Collections.emptyList();
        }
    }

    public static String toJson(List<LocalDate> dates) {
        if (dates == null || dates.isEmpty()) {
            return "[]";
        }
        try {
            return MAPPER.writeValueAsString(dates);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to serialize dates to JSON", ex);
        }
    }
}
