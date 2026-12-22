CREATE TABLE public.health_food_entries (
    uuid        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id     UUID         NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,
    title       VARCHAR(256) NOT NULL,
    emoji       VARCHAR(16)  NOT NULL,
    body        JSONB        NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_health_food_entries_team_title
    ON public.health_food_entries (team_id, lower(title));
