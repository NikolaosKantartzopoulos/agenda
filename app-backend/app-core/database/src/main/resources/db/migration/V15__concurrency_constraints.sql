-- Shopping: case-insensitive unique names (match app validators)
ALTER TABLE public.shopping_category DROP CONSTRAINT IF EXISTS uq_category_per_team;
CREATE UNIQUE INDEX IF NOT EXISTS uq_shopping_category_name_per_team_ci
    ON public.shopping_category (team_id, LOWER(shopping_category_display_name));

ALTER TABLE public.shopping_subcategory DROP CONSTRAINT IF EXISTS uq_subcat_per_cat;
CREATE UNIQUE INDEX IF NOT EXISTS uq_shopping_subcat_name_per_category_ci
    ON public.shopping_subcategory (shopping_category_id, LOWER(shopping_subcategory_display_name));

ALTER TABLE public.shopping_item DROP CONSTRAINT IF EXISTS uq_item_per_sub;
CREATE UNIQUE INDEX IF NOT EXISTS uq_shopping_item_name_per_subcategory_ci
    ON public.shopping_item (shopping_subcategory_id, LOWER(shopping_item_display_name));

-- Auth: globally unique team names (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS uq_agenda_team_name_ci
    ON public.agenda_application_teams (LOWER(team_name));

-- Calendar: one auto "To do" series per team
CREATE UNIQUE INDEX IF NOT EXISTS uq_event_series_team_todo_ci
    ON public.event_entry_series (team_id)
    WHERE LOWER(TRIM(series_title)) = 'to do';

-- Targets: optimistic locking for success_dates updates
ALTER TABLE public.targets
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

-- Finances: optimistic locking (@Version) on frequently updated rows
ALTER TABLE public.financial_categories
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.financial_subcategories
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.financial_budget_entries
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.financial_transactions
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

-- Calendar: optimistic locking (@Version) on frequently updated rows
ALTER TABLE public.event_entry_series
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.event_entries
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

-- Shopping: optimistic locking (@Version) on frequently updated rows
ALTER TABLE public.shopping_category
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.shopping_subcategory
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

ALTER TABLE public.shopping_item
    ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;
