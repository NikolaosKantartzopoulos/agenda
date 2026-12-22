package gr.rtlan.schedule.finances.converter.context;

import java.time.Instant;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateFinancialTransactionContext {

    private final AgendaApplicationTeam team;
    private final BudgetEntry budgetEntry;
    private final AgendaApplicationUser actor;
    private final CreateOngoingTransactionRequest request;
    private final Instant transactionDate;
}
