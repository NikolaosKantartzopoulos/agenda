package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.repo.proj.CompareRowRaw;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface CompareRepository extends Repository<BudgetEntry, UUID> {

    /**
     * Compare entries for a SINGLE fiscal year window.
     * Assumes :fromDate and :toDate belong to the same calendar year and projects the partial sum
     * to a yearly value using (days_in_year / period_days).
     * - Picks the yearly_budget header for the fiscal year of :toDate.
     * - Aggregates transactions by t.budget_entry_id (required on every row since V17).
     * Replace UTC with Europe/Athens if Instants are stored as Athens-local days.
     */
    @Query(value = """
        WITH fiscal AS (
          SELECT EXTRACT(YEAR FROM CAST(:toDate AS date))::int AS fiscal_year
        ),
        picked_header AS (
          SELECT y.*
          FROM financial_yearly_budget y
          JOIN fiscal f ON f.fiscal_year = y.fiscal_year
          WHERE y.team_id = :teamId
          LIMIT 1
        ),
        period AS (
          SELECT
            GREATEST(
              1,
              (CAST(:toDate AS date) - CAST(:fromDate AS date)) + 1
            ) AS period_days,
            ( make_date((SELECT fiscal_year FROM fiscal), 12, 31)
            - make_date((SELECT fiscal_year FROM fiscal), 1,  1) + 1) AS days_in_year
        ),
        tx_sum AS (
          SELECT
            t.budget_entry_id AS budget_entry_id,
            COALESCE(SUM(t.amount), 0)::numeric(12,2) AS sum_in_range
          FROM financial_transactions t
          WHERE t.team_id = :teamId
            -- Sargable date boundaries
            AND t.transaction_date >= CAST(:fromDate AS timestamp) AT TIME ZONE 'UTC'
            AND t.transaction_date <  (CAST(:toDate AS timestamp) + INTERVAL '1 day') AT TIME ZONE 'UTC'
          GROUP BY t.budget_entry_id
        )
        SELECT
          be.budget_entry_id                       AS budgetEntryId,
          be.subcategory_id                        AS subcategoryId,
          sc.category_id                           AS categoryId,
          be.username                              AS username,
          sc.display_name                          AS subcategoryName,
          c.display_name                           AS categoryName,
          ybl.amount_planned                       AS expectedYearlyAccordingToBudget,
          ROUND(
            COALESCE(tx.sum_in_range, 0)
            * (SELECT days_in_year FROM period)::numeric
            / NULLIF((SELECT period_days FROM period), 0),
            2
          ) AS projectedYearlyAccordingToBudget
        FROM picked_header h
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = h.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c  ON c.category_id        = sc.category_id
        LEFT JOIN tx_sum tx          ON tx.budget_entry_id   = be.budget_entry_id
        WHERE be.team_id   = :teamId
          AND be.frequency = :frequency
        ORDER BY ybl.amount_planned DESC, c.display_name, sc.display_name
        """, nativeQuery = true)
    List<CompareRowRaw> compareRows(
        @Param("teamId") UUID teamId,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate,
        @Param("frequency") String frequencyVarchar // 'ONGOING' | 'PER_YEAR' | 'ONE_OFF'
    );

    /**
     * Lightweight variant that returns only the projected yearly amounts for ONGOING EXPENSE entries.
     * Uses the same fiscal-year selection and date normalization as above.
     */
    @Query(value = """
        WITH fiscal AS (
          SELECT EXTRACT(YEAR FROM CAST(:toDate AS date))::int AS fiscal_year
        ),
        picked_header AS (
          SELECT y.*
          FROM financial_yearly_budget y
          JOIN fiscal f ON f.fiscal_year = y.fiscal_year
          WHERE y.team_id = :teamId
          LIMIT 1
        ),
        period AS (
          SELECT
            GREATEST(1, (CAST(:toDate AS date) - CAST(:fromDate AS date)) + 1) AS period_days,
            ( make_date((SELECT fiscal_year FROM fiscal), 12, 31)
            - make_date((SELECT fiscal_year FROM fiscal), 1,  1) + 1) AS days_in_year
        ),
        tx_sum AS (
          SELECT
            t.budget_entry_id AS budget_entry_id,
            COALESCE(SUM(t.amount), 0)::numeric(12,2) AS sum_in_range
          FROM financial_transactions t
          WHERE t.team_id = :teamId
            -- Sargable date boundaries
            AND t.transaction_date >= CAST(:fromDate AS timestamp) AT TIME ZONE 'UTC'
            AND t.transaction_date <  (CAST(:toDate AS timestamp) + INTERVAL '1 day') AT TIME ZONE 'UTC'
          GROUP BY t.budget_entry_id
        )
        SELECT
          ROUND(
            COALESCE(tx.sum_in_range, 0)
            * (SELECT days_in_year FROM period)::numeric
            / NULLIF((SELECT period_days FROM period), 0),
            2
          ) AS projectedYearlyAccordingToBudget
        FROM picked_header h
        JOIN financial_yearly_budget_lines ybl ON ybl.yearly_budget_id = h.yearly_budget_id
        JOIN financial_budget_entries be       ON be.budget_entry_id   = ybl.budget_entry_id
        JOIN financial_subcategories sc ON sc.subcategory_id = be.subcategory_id
        JOIN financial_categories c  ON c.category_id        = sc.category_id
        LEFT JOIN tx_sum tx          ON tx.budget_entry_id   = be.budget_entry_id
        WHERE be.team_id = :teamId
          AND be.frequency = 'ONGOING'
          AND c.transaction_type = 'EXPENSE'
        """, nativeQuery = true)
    List<java.math.BigDecimal> projectedYearlyOngoingExpenseRows(
        @Param("teamId") UUID teamId,
        @Param("fromDate") java.time.LocalDate fromDate,
        @Param("toDate") java.time.LocalDate toDate
    );
}
