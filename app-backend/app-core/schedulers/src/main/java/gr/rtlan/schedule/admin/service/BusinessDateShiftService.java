package gr.rtlan.schedule.admin.service;

import gr.rtlan.schedule.admin.dto.DateShiftResult;
import gr.rtlan.schedule.calendar.cache.EvictCalendarCaches;
import gr.rtlan.schedule.finances.cache.EvictFinancialTransactionCaches;
import gr.rtlan.schedule.targets.domain.Target;
import gr.rtlan.schedule.targets.repo.TargetRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Shifts business-facing dates across portfolio tables while preserving time-of-day.
 */
@Service
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
@RequiredArgsConstructor
public class BusinessDateShiftService {

    /**
     * Staging offset for tables whose PK/unique key includes a date column.
     * Two-phase shift avoids transient duplicate-key collisions during bulk updates.
     */
    private static final int DATE_KEY_TEMP_OFFSET_DAYS = 100_000;

    private final EntityManager entityManager;
    private final TargetRepository targetRepository;

    @Transactional
    @EvictCalendarCaches
    @EvictFinancialTransactionCaches
    public Optional<DateShiftResult> advanceOneDay(LocalDate rolloverDate) {
        // Claim the day in the same transaction as the shifts so a failed run can be retried.
        int claimed = entityManager.createNativeQuery("""
            INSERT INTO public.demo_date_rollover_runs (rollover_date)
            VALUES (:rolloverDate)
            ON CONFLICT (rollover_date) DO NOTHING
            """)
            .setParameter("rolloverDate", rolloverDate)
            .executeUpdate();
        if (claimed == 0) {
            return Optional.empty();
        }

        int signedDays = 1;

        int events = entityManager.createNativeQuery("""
            UPDATE event_entries
            SET event_datetime = event_datetime + (:signedDays * INTERVAL '1 day'),
                event_end_datetime = CASE
                    WHEN event_end_datetime IS NOT NULL THEN event_end_datetime + (:signedDays * INTERVAL '1 day')
                    ELSE NULL
                END,
                notify_datetime = CASE
                    WHEN notify_datetime IS NOT NULL THEN notify_datetime + (:signedDays * INTERVAL '1 day')
                    ELSE NULL
                END
            """)
            .setParameter("signedDays", signedDays)
            .executeUpdate();

        int transactions = entityManager.createNativeQuery("""
            UPDATE financial_transactions
            SET transaction_date = transaction_date + (:signedDays * INTERVAL '1 day')
            """)
            .setParameter("signedDays", signedDays)
            .executeUpdate();

        int snapshots = shiftDateKeyColumn(
            "treasury_snapshot",
            "references_snapshot_date",
            signedDays
        );

        int healthLogs = shiftDateKeyColumn(
            "health_daily_logs",
            "log_date",
            signedDays
        );

        int seasons = entityManager.createNativeQuery("""
            UPDATE fruits_and_vegetables_seasons
            SET season_start_date = season_start_date + (:signedDays * INTERVAL '1 day'),
                season_end_date = season_end_date + (:signedDays * INTERVAL '1 day')
            """)
            .setParameter("signedDays", signedDays)
            .executeUpdate();

        int failedTargets = entityManager.createNativeQuery("""
            UPDATE targets
            SET failed_at = failed_at + (:signedDays * INTERVAL '1 day')
            WHERE failed_at IS NOT NULL
            """)
            .setParameter("signedDays", signedDays)
            .executeUpdate();

        int targetsWithDates = shiftTargetSuccessDates(signedDays);

        return Optional.of(new DateShiftResult(
            events,
            transactions,
            snapshots,
            healthLogs,
            seasons,
            targetsWithDates,
            failedTargets,
            signedDays
        ));
    }

    private int shiftDateKeyColumn(String table, String dateColumn, int signedDays) {
        entityManager.createNativeQuery("""
            UPDATE %s
            SET %s = %s + :tempOffset
            """.formatted(table, dateColumn, dateColumn))
            .setParameter("tempOffset", DATE_KEY_TEMP_OFFSET_DAYS)
            .executeUpdate();

        return entityManager.createNativeQuery("""
            UPDATE %s
            SET %s = %s + :secondPhase
            """.formatted(table, dateColumn, dateColumn))
            .setParameter("secondPhase", signedDays - DATE_KEY_TEMP_OFFSET_DAYS)
            .executeUpdate();
    }

    private int shiftTargetSuccessDates(int signedDays) {
        List<Target> targets = targetRepository.findAll();
        int updated = 0;

        for (Target target : targets) {
            List<LocalDate> dates = target.getSuccessDates();
            if (dates.isEmpty()) {
                continue;
            }
            target.setSuccessDates(dates.stream().map(date -> date.plusDays(signedDays)).toList());
            updated++;
        }

        if (updated > 0) {
            targetRepository.saveAll(targets);
        }

        return updated;
    }
}
