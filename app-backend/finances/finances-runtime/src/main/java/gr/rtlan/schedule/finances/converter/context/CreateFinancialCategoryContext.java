package gr.rtlan.schedule.finances.converter.context;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.finances.dto.CategoryCreateRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateFinancialCategoryContext {

    private final AgendaApplicationTeam team;
    private final CategoryCreateRequest request;
}
