package gr.rtlan.schedule.finances.dto;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import lombok.Data;

@Data
public class YearBudgetCategoryNode {
    private UUID id;
    private String name;
    private BigDecimal total = BigDecimal.ZERO;
    private BigDecimal perDay = BigDecimal.ZERO;
    private int subcategoriesNumber;
    private Map<UUID, YearBudgetSubcategoryNode> subcategories = new LinkedHashMap<>();
}
