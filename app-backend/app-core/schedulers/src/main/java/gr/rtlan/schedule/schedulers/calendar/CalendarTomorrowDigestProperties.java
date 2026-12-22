package gr.rtlan.schedule.schedulers.calendar;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.calendar.tomorrow-digest")
@Getter
@Setter
public class CalendarTomorrowDigestProperties {

    private String frontendBaseUrl = "https://schedule.example.com";
}
