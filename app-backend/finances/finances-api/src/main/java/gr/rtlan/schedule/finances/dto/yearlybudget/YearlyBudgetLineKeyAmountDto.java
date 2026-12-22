package gr.rtlan.schedule.finances.dto.yearlybudget;

import java.math.BigDecimal;
import java.util.UUID;

public record YearlyBudgetLineKeyAmountDto(UUID lineId, UUID budgetEntryId, BigDecimal amountPlanned) {}
