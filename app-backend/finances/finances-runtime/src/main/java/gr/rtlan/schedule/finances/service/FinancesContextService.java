package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import java.util.UUID;

public interface FinancesContextService {
    FinancesContextResponse getContext(UUID teamId);
}
