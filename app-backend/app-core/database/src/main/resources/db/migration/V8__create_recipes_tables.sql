CREATE TABLE IF NOT EXISTS public.recipes
(
    recipe_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    team_id     UUID NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    title       VARCHAR(64) NOT NULL,
    ingredients TEXT,
    "method"    TEXT,
    emoji       VARCHAR(8),
    favorite    BOOLEAN      NOT NULL DEFAULT FALSE,

    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recipes_team
    ON public.recipes (team_id);

CREATE INDEX IF NOT EXISTS idx_recipes_team_favorite
    ON public.recipes (team_id, favorite);
