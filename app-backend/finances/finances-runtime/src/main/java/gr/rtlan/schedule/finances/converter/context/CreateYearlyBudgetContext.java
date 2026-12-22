package gr.rtlan.schedule.finances.converter.context;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateYearlyBudgetContext {

    private final AgendaApplicationTeam team;
    private final int fiscalYear;
}
