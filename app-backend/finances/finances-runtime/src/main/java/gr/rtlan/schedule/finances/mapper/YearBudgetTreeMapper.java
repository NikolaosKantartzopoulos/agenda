package gr.rtlan.schedule.finances.mapper;

import gr.rtlan.schedule.finances.dto.YearBudgetCategoryNode;
import gr.rtlan.schedule.finances.dto.YearBudgetEntryNode;
import gr.rtlan.schedule.finances.dto.YearBudgetSubcategoryNode;
import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.repo.proj.YearlyBudgetLineFlat;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Year;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
public class YearBudgetTreeMapper {

    public YearBudgetView toTreeView(int fiscalYear, UUID yearlyBudgetId, List<YearlyBudgetLineFlat> rows) {
        YearBudgetView view = new YearBudgetView();
        view.setYear(fiscalYear);
        view.setYearlyBudgetId(yearlyBudgetId);

        int daysInYear = Year.isLeap(fiscalYear) ? 366 : 365;

        for (YearlyBudgetLineFlat row : rows) {
            var cat = view.getCategories().computeIfAbsent(row.getCategoryId(), id -> {
                YearBudgetCategoryNode categoryNode = new YearBudgetCategoryNode();
                categoryNode.setId(id);
                categoryNode.setName(row.getCategoryName());
                return categoryNode;
            });

            var sub = cat.getSubcategories().computeIfAbsent(row.getSubcategoryId(), id -> {
                YearBudgetSubcategoryNode subcategoryNode = new YearBudgetSubcategoryNode();
                subcategoryNode.setId(id);
                subcategoryNode.setName(row.getSubcategoryName());
                return subcategoryNode;
            });

            var entry = sub.getEntries().computeIfAbsent(row.getBudgetEntryId(), id -> {
                YearBudgetEntryNode entryNode = new YearBudgetEntryNode();
                entryNode.setId(id);
                entryNode.setLineId(row.getLineId());
                entryNode.setName(Optional.ofNullable(row.getEntryLabel()).filter(label -> !label.isBlank())
                    .orElse(row.getSubcategoryName()));
                entryNode.setAmountPlanned(BigDecimal.ZERO);
                return entryNode;
            });

            entry.setLineId(row.getLineId());
            BigDecimal amt = Optional.ofNullable(row.getAmountPlanned()).orElse(BigDecimal.ZERO);
            entry.setAmountPlanned(entry.getAmountPlanned().add(amt));
        }

        BigDecimal grand = BigDecimal.ZERO;
        for (YearBudgetCategoryNode cat : view.getCategories().values()) {
            BigDecimal catTotal = BigDecimal.ZERO;
            cat.setSubcategoriesNumber(cat.getSubcategories().size());

            for (YearBudgetSubcategoryNode sub : cat.getSubcategories().values()) {
                BigDecimal subTotal = BigDecimal.ZERO;
                sub.setEntriesNumber(sub.getEntries().size());

                for (YearBudgetEntryNode entryNode : sub.getEntries().values()) {
                    subTotal = subTotal.add(zero(entryNode.getAmountPlanned()));
                    entryNode.setPerDay(perDay(entryNode.getAmountPlanned(), daysInYear));
                }

                sub.setTotal(subTotal);
                sub.setPerDay(perDay(subTotal, daysInYear));
                catTotal = catTotal.add(subTotal);
            }

            cat.setTotal(catTotal);
            cat.setPerDay(perDay(catTotal, daysInYear));
            grand = grand.add(catTotal);
        }

        view.setTotal(grand);
        return view;
    }

    private static BigDecimal zero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private static BigDecimal perDay(BigDecimal amount, int days) {
        if (amount == null || days <= 0) {
            return BigDecimal.ZERO;
        }
        return amount.divide(BigDecimal.valueOf(days), 2, RoundingMode.HALF_UP);
    }
}
