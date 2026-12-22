package gr.rtlan.schedule.finances.api;

import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;

import java.util.UUID;

public interface FinancesContextApi {

    FinancesContextResponse getContext(UUID teamId);
}
