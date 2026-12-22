package gr.rtlan.schedule.schedulers.calendar;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration(proxyBeanMethods = false)
@ConditionalOnCalendarMail
public class CalendarEmailConfiguration {

    @Bean(defaultCandidate = false)
    public ThreadPoolTaskExecutor calendarEmailExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(2);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("calendar-email-");
        // Reject excess work rather than sending email on the request thread.
        // Pending mail is best effort and need not survive application shutdown.
        executor.setWaitForTasksToCompleteOnShutdown(false);
        return executor;
    }
}
