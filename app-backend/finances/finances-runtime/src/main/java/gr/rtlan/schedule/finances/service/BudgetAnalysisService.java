package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;
import java.util.UUID;

public interface BudgetAnalysisService {
    ExpectedBalanceResponse expectedBalance(UUID teamId, int year, int monthsPeriod);
}
