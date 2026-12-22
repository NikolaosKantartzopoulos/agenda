package gr.rtlan.schedule.finances.repo.spec;

import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.repo.proj.MonthlyExpenseRowRaw;
import gr.rtlan.schedule.finances.repo.proj.BaseYearTotalRaw;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface MonthlyExpensesRepository extends Repository<FinancialTransaction, UUID> {

    @Query(value = """
        SELECT
          -- Safely extract month based on UTC to prevent boundary drift
          EXTRACT(MONTH FROM t.transaction_date AT TIME ZONE 'UTC')::int AS monthNumber,
          TO_CHAR(t.transaction_date AT TIME ZONE 'UTC', 'FMMonth')      AS monthName,
          c.display_name                              AS categoryName,
          sc.display_name                             AS subcategoryName,
          SUM(ABS(t.amount))::numeric(12,2)           AS value
        FROM financial_transactions t
        JOIN financial_subcategories sc ON sc.subcategory_id = t.subcategory_id
        JOIN financial_categories     c ON c.category_id     = sc.category_id
        WHERE t.team_id = :teamId
          -- Sargable boundaries covering the entire target date
          AND t.transaction_date >= CAST(:fromDate AS timestamp) AT TIME ZONE 'UTC'
          AND t.transaction_date <  (CAST(:toDate AS timestamp) + INTERVAL '1 day') AT TIME ZONE 'UTC'
          AND c.transaction_type = 'EXPENSE'
        GROUP BY 1,2,3,4
        ORDER BY 1,3,4
        """, nativeQuery = true)
    List<MonthlyExpenseRowRaw> monthlyExpenseRows(
        @Param("teamId") UUID teamId,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate
    );

    // Total "base expenses" per fiscal year: EXPENSE + (ONE_OFF or PER_YEAR)
    @Query(value = """
        SELECT
          y.fiscal_year AS fiscalYear,
          SUM(ybl.amount_planned)::numeric(14,2) AS total
        FROM financial_yearly_budget y
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = y.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c      ON c.category_id     = sc.category_id
        WHERE y.team_id = :teamId
          AND c.transaction_type = 'EXPENSE'
          AND be.frequency IN ('ONE_OFF','PER_YEAR')
        GROUP BY y.fiscal_year
        ORDER BY y.fiscal_year
        """, nativeQuery = true)
    List<BaseYearTotalRaw> baseExpenseTotalsByFiscalYear(@Param("teamId") UUID teamId);
}
