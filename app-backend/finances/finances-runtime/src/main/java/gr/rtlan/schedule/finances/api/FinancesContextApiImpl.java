package gr.rtlan.schedule.finances.api;

import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import gr.rtlan.schedule.finances.service.FinancesContextService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FinancesContextApiImpl implements FinancesContextApi {

    private final FinancesContextService financesContextService;

    @Override
    public FinancesContextResponse getContext(UUID teamId) {
        return financesContextService.getContext(teamId);
    }
}
