package gr.rtlan.schedule.finances.converters;

import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import gr.rtlan.schedule.finances.dto.context.FinancialBudgetEntryContextDto;
import gr.rtlan.schedule.finances.dto.context.FinancialCategoryContextDto;
import gr.rtlan.schedule.finances.dto.context.FinancialSubcategoryContextDto;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.converter.context.FinancesRawContext;
import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class FinancesContextResponseConverter implements Converter<FinancesRawContext, FinancesContextResponse> {

    private static final String DEFAULT_HEX_COLOR = "#CCCCCC";
    private static final String DEFAULT_COMMON_DISPLAY_NAME = "Common";
    private static final String DEFAULT_COMMON_HEX_COLOR = "#888888";

    @Override
    public FinancesContextResponse convert(FinancesRawContext source) {
        if (source == null) return null;

        final List<FinancialCategory> categories   = safeList(source.getCategories());
        final List<FinancialSubcategory> subs      = safeList(source.getSubcategories());
        final List<BudgetEntry> entries            = safeList(source.getBudgetEntries());

        final Map<UUID, List<BudgetEntry>> entriesBySubcategoryId = entries.stream()
            .filter(entry -> entry.getSubcategory() != null && entry.getSubcategory().getId() != null)
            .collect(Collectors.groupingBy(entry -> entry.getSubcategory().getId()));

        // Pre-compute totals once
        final FinancialContextTotals totals = computeTotals(entries);

        final FinancesContextResponse target = new FinancesContextResponse();
        target.setCategories(categories.stream().map(category -> convertCategory(category, totals)).collect(Collectors.toList()));
        target.setSubcategories(subs.stream().map(subcategory -> convertSubcategory(subcategory, totals, entriesBySubcategoryId)).collect(Collectors.toList()));
        target.setEntries(entries.stream().map(this::convertBudgetEntry).collect(Collectors.toList()));
        return target;
    }

    /* Category */
    private FinancialCategoryContextDto convertCategory(FinancialCategory category, FinancialContextTotals totals) {
        if (category == null) return null;

        final FinancialCategoryContextDto dto = new FinancialCategoryContextDto();
        dto.setCategoryId(category.getId());
        dto.setCategoryDisplayName(category.getDisplayName());

        dto.setCategoryHexColor(category.getHexColor());
        dto.setEffectiveHexColor(determineCategoryEffectiveHexColor(category));

        final String tx = category.getTransactionType() != null ? category.getTransactionType().name() : null;
        dto.setCategoryTransactionType(tx);
        dto.setCategoryTransactionTypeDisplayName(getTransactionTypeDisplayName(tx));

        final UUID id = category.getId();
        dto.setAbsoluteCategoryTotalAmount(totals.absCategoryTotals.getOrDefault(id, BigDecimal.ZERO));
        dto.setSignedCategoryTotalAmount(totals.signedCategoryTotals.getOrDefault(id, BigDecimal.ZERO));

        return dto;
    }

    /* Subcategory */
    private FinancialSubcategoryContextDto convertSubcategory(
        FinancialSubcategory subcategory,
        FinancialContextTotals totals,
        Map<UUID, List<BudgetEntry>> entriesBySubcategoryId
    ) {
        if (subcategory == null) return null;

        final FinancialSubcategoryContextDto dto = new FinancialSubcategoryContextDto();

        final FinancialCategory category = subcategory.getCategory();
        if (category != null) {
            dto.setCategoryId(category.getId());
            dto.setCategoryDisplayName(category.getDisplayName());
            dto.setCategoryEffectiveHexColor(determineCategoryEffectiveHexColor(category));

            final String tx = category.getTransactionType() != null ? category.getTransactionType().name() : null;
            dto.setCategoryTransactionType(tx);
            dto.setCategoryTransactionTypeDisplayName(getTransactionTypeDisplayName(tx));
        }

        dto.setSubcategoryId(subcategory.getId());
        dto.setSubcategoryDisplayName(subcategory.getDisplayName());
        dto.setSubcategoryHexColor(subcategory.getHexColor());
        dto.setSubcategoryEffectiveHexColor(determineSubcategoryEffectiveHexColor(subcategory));

        if (subcategory.getOwner() != null) {
            dto.setSubcategoryTiedUsername(subcategory.getOwner().getUsername());
            dto.setSubcategoryTiedUserHexColor(subcategory.getOwner().getPrimaryColorHex());
            dto.setSubcategoryTiedUserDisplayName(subcategory.getOwner().getDisplayName());
        }

        final UUID sid = subcategory.getId();
        dto.setAbsoluteSubcategoryTotalAmount(totals.absSubcategoryTotals.getOrDefault(sid, BigDecimal.ZERO));
        dto.setSignedSubcategoryTotalAmount(totals.signedSubcategoryTotals.getOrDefault(sid, BigDecimal.ZERO));

        List<BudgetEntry> linkedEntries = entriesBySubcategoryId.getOrDefault(sid, List.of());
        dto.setBudgetEntryCount(linkedEntries.size());
        dto.setBudgetEntryIds(linkedEntries.stream().map(BudgetEntry::getId).toList());

        return dto;
    }

    /* Entry */
    private FinancialBudgetEntryContextDto convertBudgetEntry(BudgetEntry entry) {
        if (entry == null) return null;

        final FinancialBudgetEntryContextDto dto = new FinancialBudgetEntryContextDto();

        final FinancialSubcategory sub = entry.getSubcategory();
        final FinancialCategory cat = (sub != null) ? sub.getCategory() : null;

        // Category context
        if (cat != null) {
            dto.setCategoryId(cat.getId());
            dto.setCategoryDisplayName(cat.getDisplayName());
            dto.setCategoryEffectiveHexColor(determineCategoryEffectiveHexColor(cat));
            final String tx = (cat.getTransactionType() != null) ? cat.getTransactionType().name() : null;
            dto.setCategoryTransactionType(tx);
            dto.setCategoryTransactionTypeDisplayName(getTransactionTypeDisplayName(tx));
        }

        // Subcategory context
        if (sub != null) {
            dto.setSubcategoryId(sub.getId());
            dto.setSubcategoryDisplayName(sub.getDisplayName());
            dto.setSubcategoryHexColor(sub.getHexColor());
            dto.setSubcategoryEffectiveHexColor(determineSubcategoryEffectiveHexColor(sub));
            if (sub.getOwner() != null) {
                dto.setSubcategoryTiedUsername(sub.getOwner().getUsername());
            }
        }

        // Entry details
        dto.setEntryId(entry.getId());
        dto.setEntryDisplayName(
            entry.getUser() != null ? entry.getUser().getDisplayName() : DEFAULT_COMMON_DISPLAY_NAME
        );

        // Amounts (absolute and signed)
        final BigDecimal annual = (entry.getExpectedAnnualAmount() != null) ? entry.getExpectedAnnualAmount() : BigDecimal.ZERO;
        final BigDecimal monthly = annual.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

        final String effTx = categoryTransactionTypeName(cat);
        final BigDecimal signedAnnual =
            "EXPENSE".equals(effTx) ? annual.negate() : annual;
        final BigDecimal signedMonthly = signedAnnual.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

        dto.setExpectedAbsoluteAnnualAmount(annual.abs());
        dto.setExpectedAbsoluteMonthlyAmount(monthly.abs());
        dto.setExpectedSignedAnnualAmount(signedAnnual);
        dto.setExpectedSignedMonthlyAmount(signedMonthly);

        // Currency (static unless you wire real currency)
        dto.setCurrencySymbol("€");
        dto.setCurrencyCode("EUR");

        // Effective tx
        dto.setEffectiveTransactionType(effTx);

        // Tied user block
        if (entry.getUser() != null) {
            dto.setBudgetEntryTiedUserUsername(entry.getUser().getUsername());
            dto.setBudgetEntryTiedUserDisplayName(entry.getUser().getDisplayName());
            dto.setBudgetEntryTiedUserHexColor(entry.getUser().getPrimaryColorHex());
        } else {
            dto.setBudgetEntryTiedUserUsername(null);
            dto.setBudgetEntryTiedUserDisplayName(DEFAULT_COMMON_DISPLAY_NAME);
            dto.setBudgetEntryTiedUserHexColor(null);
        }

        // Notes / frequency
        dto.setNotes(entry.getNotes());
        dto.setFrequency(entry.getFrequency() != null ? entry.getFrequency().name() : null);

        // Effective color for the entry
        dto.setBudgetEntryEffectiveHexColor(determineBudgetEntryEffectiveHexColor(entry, sub, cat));

        return dto;
    }

    /* Totals computation */

    private FinancialContextTotals computeTotals(List<BudgetEntry> entries) {
        final FinancialContextTotals totals = new FinancialContextTotals();
        for (BudgetEntry entry : entries) {
            if (entry == null) continue;

            final FinancialSubcategory sub = entry.getSubcategory();
            final FinancialCategory cat = (sub != null) ? sub.getCategory() : null;

            final BigDecimal amount = (entry.getExpectedAnnualAmount() != null) ? entry.getExpectedAnnualAmount() : BigDecimal.ZERO;
            final String effTx = categoryTransactionTypeName(cat);

            final BigDecimal signed = switch (effTx) {
                case "EXPENSE" -> amount.negate();
                case "INCOME"  -> amount;
                default        -> amount; // null/unknown: treat as positive
            };
            final BigDecimal abs = amount.abs();

            // Per subcategory
            if (sub != null && sub.getId() != null) {
                add(totals.absSubcategoryTotals, sub.getId(), abs);
                add(totals.signedSubcategoryTotals, sub.getId(), signed);
            }

            // Per category
            if (cat != null && cat.getId() != null) {
                add(totals.absCategoryTotals, cat.getId(), abs);
                add(totals.signedCategoryTotals, cat.getId(), signed);
            }
        }
        return totals;
    }

    private void add(Map<UUID, BigDecimal> map, UUID id, BigDecimal delta) {
        map.merge(id, delta, BigDecimal::add);
    }

    /* Helpers */
    private String getTransactionTypeDisplayName(String transactionType) {
        if (transactionType == null) return null;
        return switch (transactionType) {
            case "INCOME"  -> "Income";
            case "EXPENSE" -> "Expense";
            default        -> transactionType;
        };
    }

    private String determineCategoryEffectiveHexColor(FinancialCategory category) {
        if (category == null) return DEFAULT_HEX_COLOR;
        final String hex = category.getHexColor();
        return hasText(hex) ? hex : DEFAULT_HEX_COLOR;
    }

    private String determineSubcategoryEffectiveHexColor(FinancialSubcategory subcategory) {
        if (subcategory == null) return DEFAULT_HEX_COLOR;

        if (subcategory.getOwner() != null && hasText(subcategory.getOwner().getPrimaryColorHex())) {
            return subcategory.getOwner().getPrimaryColorHex();
        }
        if (hasText(subcategory.getHexColor())) {
            return subcategory.getHexColor();
        }
        if (subcategory.getCategory() != null && hasText(subcategory.getCategory().getHexColor())) {
            return subcategory.getCategory().getHexColor();
        }
        return DEFAULT_HEX_COLOR;
    }

    private String determineBudgetEntryEffectiveHexColor(BudgetEntry entry,
                                                         FinancialSubcategory sub,
                                                         FinancialCategory cat) {
        if (entry != null && entry.getUser() != null && hasText(entry.getUser().getPrimaryColorHex())) {
            return entry.getUser().getPrimaryColorHex();
        }
        if (sub != null) {
            final String subEff = determineSubcategoryEffectiveHexColor(sub);
            if (hasText(subEff)) return subEff;
        }
        if (cat != null) {
            final String catEff = determineCategoryEffectiveHexColor(cat);
            if (hasText(catEff)) return catEff;
        }
        return DEFAULT_COMMON_HEX_COLOR;
    }

    private String categoryTransactionTypeName(FinancialCategory category) {
        return (category != null && category.getTransactionType() != null)
            ? category.getTransactionType().name()
            : null;
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static <T> List<T> safeList(List<T> list) {
        return (list != null) ? list : Collections.emptyList();
    }
}
