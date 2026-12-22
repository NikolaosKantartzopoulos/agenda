package gr.rtlan.schedule.finances.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Data;

@Data
public class YearBudgetEntryNode {
    private UUID id;              // budgetEntryId
    private UUID lineId;
    private String name;          // optional (from BudgetEntry label if you have one; else use subcategory name)
    private BigDecimal amountPlanned = BigDecimal.ZERO;
    private BigDecimal perDay = BigDecimal.ZERO;
}
