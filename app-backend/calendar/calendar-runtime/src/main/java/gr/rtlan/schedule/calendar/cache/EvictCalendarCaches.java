package gr.rtlan.schedule.calendar.cache;

import org.springframework.cache.annotation.CacheEvict;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@CacheEvict(
    value = {
        "calendarHomeToday",
        "calendarNotifyToday",
        "calendarToday",
        "calendarEventsByTime",
        "calendarEventsByNotify",
        "calendarSeries"
    },
    allEntries = true,
    cacheManager = "fiveMinuteCacheManager"
)
public @interface EvictCalendarCaches {
}
