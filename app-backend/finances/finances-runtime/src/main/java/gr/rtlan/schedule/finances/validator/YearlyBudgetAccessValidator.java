package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.auth.security.ActiveTeamMembershipService;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import gr.rtlan.schedule.finances.domain.YearlyBudgetLine;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class YearlyBudgetAccessValidator {

    private final ActiveTeamMembershipService activeTeamMembershipService;

    public void requireTeam(UUID teamId) {
        if (teamId == null) {
            throw FinancesException.of(FinancesApplicationError.TEAM_ID_INVALID);
        }
    }

    public void requireYear(int fiscalYear) {
        if (fiscalYear < 2000 || fiscalYear > 2100) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_FISCAL_YEAR_OUT_OF_RANGE)
                .withMeta(Map.of("year", fiscalYear));
        }
    }

    public void requireActiveMembership(UUID teamId) {
        activeTeamMembershipService.requireActiveMembershipForCurrentUser(teamId);
    }

    public void requireTeamScope(UUID teamId, int fiscalYear) {
        requireActiveMembership(teamId);
        requireTeam(teamId);
        requireYear(fiscalYear);
    }

    public void requireActiveMembership(YearlyBudget header) {
        requireActiveMembership(header.getTeam().getTeamId());
    }

    public void requireActiveMembership(YearlyBudgetLine line) {
        requireActiveMembership(line.getYearlyBudget().getTeam().getTeamId());
    }

    public void requireLineBelongsToHeader(YearlyBudgetLine line, UUID yearlyBudgetId) {
        if (!line.getYearlyBudget().getId().equals(yearlyBudgetId)) {
            throw FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_LINE_NOT_FOUND);
        }
    }

    public void requireHeaderBelongsToTeam(YearlyBudget header, UUID teamId) {
        requireTeam(teamId);
        requireActiveMembership(teamId);
        if (header.getTeam() == null || !teamId.equals(header.getTeam().getTeamId())) {
            throw FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_NOT_FOUND);
        }
    }

    public void requireYearlyBudgetId(UUID yearlyBudgetId) {
        if (yearlyBudgetId == null) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_MISSING_REQUIRED_FIELD)
                .withMeta(Map.of("field", "yearlyBudgetId"));
        }
    }

    public void requireLineId(UUID yearlyBudgetLineId) {
        if (yearlyBudgetLineId == null) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_MISSING_REQUIRED_FIELD)
                .withMeta(Map.of("field", "yearlyBudgetLineId"));
        }
    }

    public void requireNonNegativeAmount(java.math.BigDecimal amount) {
        if (amount == null || amount.signum() < 0) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_AMOUNT_NON_NEGATIVE);
        }
    }

    public void requireBudgetEntryIds(java.util.List<UUID> budgetEntryIds) {
        if (budgetEntryIds == null || budgetEntryIds.isEmpty()) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_MISSING_REQUIRED_FIELD)
                .withMeta(Map.of("field", "budgetEntryIds"));
        }
    }
}
