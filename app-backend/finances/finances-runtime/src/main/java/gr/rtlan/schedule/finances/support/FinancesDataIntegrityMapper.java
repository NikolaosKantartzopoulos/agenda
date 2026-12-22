package gr.rtlan.schedule.finances.support;

import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Maps PostgreSQL unique/FK constraint names from {@link DataIntegrityViolationException}
 * to typed {@link FinancesApplicationError} codes (concurrent check-then-act races).
 */
public final class FinancesDataIntegrityMapper {

    private static final Pattern PG_UNIQUE_CONSTRAINT = Pattern.compile(
        "unique constraint \"([^\"]+)\"",
        Pattern.CASE_INSENSITIVE
    );

    private static final Map<String, FinancesApplicationError> BY_CONSTRAINT = Map.ofEntries(
        Map.entry("uq_category_name_per_team_ci", FinancesApplicationError.CATEGORY_ALREADY_EXISTS),
        Map.entry("uq_subcat_name_per_category_ci", FinancesApplicationError.SUBCATEGORY_ALREADY_EXISTS),
        Map.entry("uq_budget_uniqueness_year", FinancesApplicationError.BUDGET_ENTRY_DUPLICATE),
        Map.entry("uq_budget_entry_one_per_subcategory", FinancesApplicationError.BUDGET_ENTRY_DUPLICATE),
        Map.entry("uq_yearly_budget_team_year", FinancesApplicationError.YEARLY_BUDGET_ALREADY_EXISTS),
        Map.entry("uq_yearly_budget_line", FinancesApplicationError.YEARLY_BUDGET_LINE_ALREADY_EXISTS),
        Map.entry("ux_treasury_account_team_name", FinancesApplicationError.TREASURY_ACCOUNT_ALREADY_EXISTS)
    );

    private FinancesDataIntegrityMapper() {}

    public static Optional<FinancesApplicationError> map(DataIntegrityViolationException ex) {
        if (ex == null) {
            return Optional.empty();
        }
        return constraintName(ex).map(FinancesDataIntegrityMapper::normalize).map(BY_CONSTRAINT::get);
    }

    public static FinancesException toFinancesException(DataIntegrityViolationException ex) {
        return FinancesException.of(
            map(ex).orElseThrow(() -> ex)
        );
    }

    public static boolean isBudgetEntryDuplicate(DataIntegrityViolationException ex) {
        return map(ex).filter(FinancesApplicationError.BUDGET_ENTRY_DUPLICATE::equals).isPresent();
    }

    private static String normalize(String constraintName) {
        return constraintName.toLowerCase(Locale.ROOT);
    }

    private static Optional<String> constraintName(DataIntegrityViolationException ex) {
        Throwable cause = ex.getCause();
        while (cause != null) {
            if (cause instanceof ConstraintViolationException cve && cve.getConstraintName() != null) {
                return Optional.of(cve.getConstraintName());
            }
            cause = cause.getCause();
        }
        String message = ex.getMostSpecificCause() != null
            ? ex.getMostSpecificCause().getMessage()
            : ex.getMessage();
        if (message == null) {
            return Optional.empty();
        }
        Matcher matcher = PG_UNIQUE_CONSTRAINT.matcher(message);
        if (matcher.find()) {
            return Optional.of(matcher.group(1));
        }
        return Optional.empty();
    }
}
