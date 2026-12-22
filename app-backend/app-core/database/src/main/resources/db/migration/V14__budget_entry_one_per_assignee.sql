-- Restore one budget entry per (team, subcategory, assignee).
-- Replaces V13 one-entry-per-subcategory rule.
-- Also drops unused invert_transaction_type.
-- Renames tables for consistent module prefixes (class names unchanged).

ALTER TABLE public.budget_entries RENAME TO financial_budget_entries;
ALTER TABLE public.user_teams RENAME TO agenda_user_teams;
ALTER TABLE public.yearly_budget RENAME TO financial_yearly_budget;
ALTER TABLE public.yearly_budget_lines RENAME TO financial_yearly_budget_lines;

DROP INDEX IF EXISTS public.uq_budget_entry_one_per_subcategory;

CREATE UNIQUE INDEX IF NOT EXISTS uq_budget_uniqueness_year
    ON public.financial_budget_entries (team_id, subcategory_id, COALESCE(username, '__ALL__'::varchar(32)));

ALTER TABLE public.financial_budget_entries
    DROP COLUMN IF EXISTS invert_transaction_type;
