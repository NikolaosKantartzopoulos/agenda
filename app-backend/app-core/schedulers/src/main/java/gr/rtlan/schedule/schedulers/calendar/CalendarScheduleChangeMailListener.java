package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.task.TaskExecutor;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Queues creation and schedule-change mail only after the calendar write commits.
 * Queue rejection and mail failures are logged without delaying the response for SMTP.
 */
@Component
@ConditionalOnCalendarMail
@Slf4j
public class CalendarScheduleChangeMailListener {

    private final CalendarScheduleChangeMailService mailService;
    private final TaskExecutor emailExecutor;

    public CalendarScheduleChangeMailListener(
        CalendarScheduleChangeMailService mailService,
        @Qualifier("calendarEmailExecutor") TaskExecutor emailExecutor
    ) {
        this.mailService = mailService;
        this.emailExecutor = emailExecutor;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onScheduleChange(CalendarScheduleChangeNotice notice) {
        try {
            emailExecutor.execute(() -> sendMail(notice));
        } catch (TaskRejectedException ex) {
            LOG.warn("Calendar email queue unavailable; dropping mail for event {}", notice.eventEntryId(), ex);
        }
    }

    private void sendMail(CalendarScheduleChangeNotice notice) {
        try {
            mailService.send(notice);
        } catch (Exception ex) {
            LOG.warn(
                "Calendar schedule-change mail failed for event {}",
                notice.eventEntryId(),
                ex
            );
        }
    }
}
