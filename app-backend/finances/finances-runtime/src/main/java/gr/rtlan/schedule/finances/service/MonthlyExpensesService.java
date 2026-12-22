package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;
import java.util.UUID;

public interface MonthlyExpensesService {
    MonthlyExpensesResponseDto lastFullMonths(UUID teamId, int months);
}
