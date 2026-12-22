ALTER TABLE public.health_daily_logs
    ADD COLUMN logged_foods JSONB,
    ADD COLUMN version BIGINT NOT NULL DEFAULT 0,
    ALTER COLUMN fiber_grams DROP NOT NULL;
