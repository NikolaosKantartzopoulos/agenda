package gr.rtlan.schedule.finances.converters;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

public final class FinancialContextTotals {
    public final Map<UUID, BigDecimal> absCategoryTotals = new HashMap<>();
    public final Map<UUID, BigDecimal> signedCategoryTotals = new HashMap<>();
    public final Map<UUID, BigDecimal> absSubcategoryTotals = new HashMap<>();
    public final Map<UUID, BigDecimal> signedSubcategoryTotals = new HashMap<>();
}
