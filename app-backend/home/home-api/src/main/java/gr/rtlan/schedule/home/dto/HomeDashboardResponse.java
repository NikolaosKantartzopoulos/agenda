package gr.rtlan.schedule.home.dto;

import java.util.List;

import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;

public record HomeDashboardResponse(
    List<EventEntryDto> eventsToday,
    List<EventEntryDto> notifyToday,
    List<TransactionsTopPickResponse> topPicks,
    List<FinancialTransactionDto> latestOngoingTransactions,
    FinancesContextResponse financesContext
) {
}
