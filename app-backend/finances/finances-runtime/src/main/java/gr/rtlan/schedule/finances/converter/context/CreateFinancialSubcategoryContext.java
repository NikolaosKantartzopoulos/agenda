package gr.rtlan.schedule.finances.converter.context;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.dto.SubcategoryCreateRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateFinancialSubcategoryContext {

    private final AgendaApplicationTeam team;
    private final FinancialCategory category;
    private final SubcategoryCreateRequest request;
    private final AgendaApplicationUser owner;
}
