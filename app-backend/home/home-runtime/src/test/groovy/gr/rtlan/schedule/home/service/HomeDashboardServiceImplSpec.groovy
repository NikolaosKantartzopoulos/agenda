package gr.rtlan.schedule.home.service

import gr.rtlan.schedule.calendar.api.CalendarApi
import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse
import gr.rtlan.schedule.finances.api.FinancesContextApi
import gr.rtlan.schedule.finances.api.FinancialTransactionApi
import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse
import gr.rtlan.schedule.finances.enums.TransactionFrequency
import spock.lang.Specification

class HomeDashboardServiceImplSpec extends Specification {

    CalendarApi calendarApi = Mock()
    FinancialTransactionApi financialTransactionApi = Mock()
    FinancesContextApi financesContextApi = Mock()
    HomeDashboardServiceImpl service = new HomeDashboardServiceImpl(
        calendarApi, financialTransactionApi, financesContextApi
    )

    def "load aggregates calendar, transactions, and finances context"() {
        given:
        UUID teamId = UUID.randomUUID()
        def calendarToday = new CalendarHomeTodayResponse([], [])
        def topPicks = []
        def latest = []
        def financesContext = new FinancesContextResponse()

        when:
        def result = service.load(teamId, 'Europe/Athens', 5, 10)

        then:
        1 * calendarApi.getHomeTodayEvents(teamId, null, 'Europe/Athens', null) >> calendarToday
        1 * financialTransactionApi.topOngoingPicksPastMonth(teamId, 5, 'Europe/Athens') >> topPicks
        1 * financialTransactionApi.findLatestByKind(teamId, TransactionFrequency.ONGOING, 10) >> latest
        1 * financesContextApi.getContext(teamId) >> financesContext
        0 * _

        result.eventsToday() == calendarToday.eventsToday()
        result.notifyToday() == calendarToday.notifyToday()
        result.topPicks() == topPicks
        result.latestOngoingTransactions() == latest
        result.financesContext() == financesContext
    }
}
