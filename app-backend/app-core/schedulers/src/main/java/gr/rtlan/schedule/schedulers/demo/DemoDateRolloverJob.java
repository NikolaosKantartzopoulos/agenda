package gr.rtlan.schedule.schedulers.demo;

import gr.rtlan.schedule.admin.dto.DateShiftResult;
import gr.rtlan.schedule.admin.service.BusinessDateShiftService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

/**
 * Shifts demo business dates forward by one day so portfolio data stays current.
 * Enabled only when {@code app.demo.date-rollover.enabled=true} (demo K8s ConfigMap).
 */
@Service
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
@ConditionalOnProperty(name = "app.demo.date-rollover.enabled", havingValue = "true")
@RequiredArgsConstructor
@Slf4j
public class DemoDateRolloverJob {

    private final BusinessDateShiftService businessDateShiftService;

    @Value("${app.demo.date-rollover.zone:UTC}")
    private String zone;

    @Scheduled(
        cron = "${app.demo.date-rollover.cron:0 30 3 * * ?}",
        zone = "${app.demo.date-rollover.zone:UTC}"
    )
    public void advanceDatesByOneDay() {
        LocalDate rolloverDate = LocalDate.now(ZoneId.of(zone));
        businessDateShiftService.advanceOneDay(rolloverDate).ifPresent(this::logResult);
    }

    private void logResult(DateShiftResult result) {
        LOG.info(
            "Demo date rollover complete: events={}, transactions={}, snapshots={}, healthLogs={}, "
                + "seasons={}, targetSuccessDates={}, failedTargets={}",
            result.getEvents(),
            result.getTransactions(),
            result.getSnapshots(),
            result.getHealthLogs(),
            result.getSeasons(),
            result.getTargetSuccessDates(),
            result.getFailedTargets()
        );
    }
}
