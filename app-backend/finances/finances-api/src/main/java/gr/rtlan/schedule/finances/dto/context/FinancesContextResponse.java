package gr.rtlan.schedule.finances.dto.context;

import java.util.List;

import lombok.Data;

@Data
public class FinancesContextResponse {
    List<FinancialCategoryContextDto> categories;
    List<FinancialSubcategoryContextDto> subcategories;
    List<FinancialBudgetEntryContextDto> entries;
}
