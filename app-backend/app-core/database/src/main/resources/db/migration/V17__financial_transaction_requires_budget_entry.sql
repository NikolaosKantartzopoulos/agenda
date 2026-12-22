-- V17: every financial transaction must reference a budget entry

UPDATE public.financial_transactions AS t
SET budget_entry_id = be.budget_entry_id
FROM public.financial_budget_entries AS be
WHERE t.budget_entry_id IS NULL
  AND be.team_id = t.team_id
  AND be.subcategory_id = t.subcategory_id
  AND be.username IS NOT DISTINCT FROM t.username;

DO $$
    BEGIN
        IF EXISTS (SELECT 1 FROM public.financial_transactions WHERE budget_entry_id IS NULL) THEN
            RAISE EXCEPTION 'V17: financial_transactions rows without budget_entry_id remain; backfill manually before re-running';
        END IF;
    END$$;

ALTER TABLE public.financial_transactions
    ALTER COLUMN budget_entry_id SET NOT NULL;
