package gr.rtlan.schedule.finances.converter.context;

import java.util.List;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.ToString;

@Data
@RequiredArgsConstructor
@AllArgsConstructor
@ToString
public class FinancesRawContext {
    List<FinancialCategory> categories;
    List<FinancialSubcategory> subcategories;
    List<BudgetEntry> budgetEntries;
}
