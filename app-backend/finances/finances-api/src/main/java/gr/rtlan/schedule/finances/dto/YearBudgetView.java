package gr.rtlan.schedule.finances.dto;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import lombok.Data;

@Data
public class YearBudgetView {
    private int year;
    private UUID yearlyBudgetId;
    private BigDecimal total = BigDecimal.ZERO;
    private Map<UUID, YearBudgetCategoryNode> categories = new LinkedHashMap<>();
}
