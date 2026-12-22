-- One budget entry per (team, subcategory) — matches app rule in BudgetEntryServiceImpl.
-- V1 allowed one entry per assignee via COALESCE(username, '__ALL__'); prod data was cleaned manually before deploy.

DROP INDEX IF EXISTS public.uq_budget_uniqueness_year;

CREATE UNIQUE INDEX IF NOT EXISTS uq_budget_entry_one_per_subcategory
    ON public.budget_entries (team_id, subcategory_id);
