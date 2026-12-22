package gr.rtlan.schedule.finances.dto.reports;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record MonthlyReportBuildRequest(
    @NotNull Range range,
    @NotNull Income income,
    @NotNull Expenses expenses
) {
    public record Range(
        @NotNull
        @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "startMonth must be YYYY-MM")
        String startMonth,
        @NotNull
        @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "endMonth must be YYYY-MM")
        String endMonth
    ) {}

    public record Income(
        @NotNull Policy perYearPolicy,
        @NotNull Policy oneOffPolicy
    ) {}

    public record Expenses(
        @NotNull Policy perYearPolicy,
        @NotNull Policy oneOffPolicy
    ) {}

    public enum Policy {
        BUDGET_ONLY,
        EVENLY_DISTRIBUTE_12M,
        OCCURRENCE_MONTH,
        IGNORE
    }
}
