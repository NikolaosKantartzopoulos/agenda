package gr.rtlan.schedule.schedulers.calendar;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConditionalOnCalendarMail
@EnableConfigurationProperties(CalendarTomorrowDigestProperties.class)
public class CalendarTomorrowDigestConfiguration {
}
