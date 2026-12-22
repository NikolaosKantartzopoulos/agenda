package gr.rtlan.schedule.home.service;

import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.calendar.api.CalendarApi;
import gr.rtlan.schedule.finances.api.FinancesContextApi;
import gr.rtlan.schedule.finances.api.FinancialTransactionApi;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.home.dto.HomeDashboardResponse;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class HomeDashboardServiceImpl implements HomeDashboardService {

    private final CalendarApi calendarApi;
    private final FinancialTransactionApi financialTransactionApi;
    private final FinancesContextApi financesContextApi;

    @Override
    @Transactional(readOnly = true)
    public HomeDashboardResponse load(UUID teamId, String tz, int topPicksLimit, int latestLimit) {
        var calendarToday = calendarApi.getHomeTodayEvents(teamId, null, tz, null);
        return new HomeDashboardResponse(
            calendarToday.eventsToday(),
            calendarToday.notifyToday(),
            financialTransactionApi.topOngoingPicksPastMonth(teamId, topPicksLimit, tz),
            financialTransactionApi.findLatestByKind(teamId, TransactionFrequency.ONGOING, latestLimit),
            financesContextApi.getContext(teamId)
        );
    }
}
