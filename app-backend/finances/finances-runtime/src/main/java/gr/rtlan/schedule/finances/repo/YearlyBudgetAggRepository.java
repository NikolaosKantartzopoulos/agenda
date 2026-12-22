package gr.rtlan.schedule.finances.repo;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import gr.rtlan.schedule.finances.domain.YearlyBudget;

import java.math.BigDecimal;
import java.util.UUID;

public interface YearlyBudgetAggRepository extends Repository<YearlyBudget, UUID> {

    // PER_YEAR income for given fiscal year
    @Query(value = """
        SELECT COALESCE(SUM(ybl.amount_planned),0)::numeric(14,2)
        FROM financial_yearly_budget y
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = y.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c      ON c.category_id     = sc.category_id
        WHERE y.team_id = :teamId
          AND y.fiscal_year = :year
          AND c.transaction_type = 'INCOME'
          AND be.frequency = 'PER_YEAR'
    """, nativeQuery = true)
    BigDecimal sumPerYearIncome(@Param("teamId") UUID teamId, @Param("year") int year);

    // PER_YEAR expenses for given fiscal year
    @Query(value = """
        SELECT COALESCE(SUM(ybl.amount_planned),0)::numeric(14,2)
        FROM financial_yearly_budget y
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = y.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c      ON c.category_id     = sc.category_id
        WHERE y.team_id = :teamId
          AND y.fiscal_year = :year
          AND c.transaction_type = 'EXPENSE'
          AND be.frequency = 'PER_YEAR'
    """, nativeQuery = true)
    BigDecimal sumPerYearExpenses(@Param("teamId") UUID teamId, @Param("year") int year);

    // ONE_OFF expenses for given fiscal year
    @Query(value = """
        SELECT COALESCE(SUM(ybl.amount_planned),0)::numeric(14,2)
        FROM financial_yearly_budget y
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = y.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c      ON c.category_id     = sc.category_id
        WHERE y.team_id = :teamId
          AND y.fiscal_year = :year
          AND c.transaction_type = 'EXPENSE'
          AND be.frequency = 'ONE_OFF'
    """, nativeQuery = true)
    BigDecimal sumOneOffExpenses(@Param("teamId") UUID teamId, @Param("year") int year);
}
