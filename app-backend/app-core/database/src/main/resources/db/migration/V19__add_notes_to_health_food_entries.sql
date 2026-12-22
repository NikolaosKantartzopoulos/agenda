ALTER TABLE public.health_food_entries
    ADD COLUMN IF NOT EXISTS notes VARCHAR(512);
