package gr.rtlan.schedule.finances.service.monthlyreport;

import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public final class MonthlyReportSupport {

    public static final RoundingMode RM = RoundingMode.HALF_UP;
    public static final int SCALE = 2;

    private MonthlyReportSupport() {
    }

    public static MonthlyReportKey keyOf(String category, String subcategory) {
        return new MonthlyReportKey(category, subcategory);
    }

    public static List<YearMonth> monthsInclusive(String start, String end) {
        YearMonth startMonth = YearMonth.parse(start);
        YearMonth endMonth = YearMonth.parse(end);
        return Stream.iterate(startMonth, ym -> !ym.isAfter(endMonth), ym -> ym.plusMonths(1))
            .collect(Collectors.toList());
    }

    public static Set<Integer> yearsIn(List<YearMonth> window) {
        return window.stream().map(YearMonth::getYear).collect(Collectors.toCollection(LinkedHashSet::new));
    }
}
