CREATE TABLE IF NOT EXISTS public.event_entry_series
(
    event_series_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,
    series_title VARCHAR(128) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_event_series_team
    ON public.event_entry_series (team_id);

CREATE TABLE IF NOT EXISTS public.event_entries
(
    event_entry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_series_id UUID NOT NULL
        REFERENCES public.event_entry_series (event_series_id)
            ON DELETE CASCADE,
    event_title VARCHAR(128) NOT NULL,
    event_datetime TIMESTAMPTZ NOT NULL,
    notify_datetime TIMESTAMPTZ,
    note TEXT,
    location_label TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_event_entries_series
    ON public.event_entries (event_series_id);

CREATE TABLE IF NOT EXISTS public.event_entry_users
(
    event_entry_id UUID NOT NULL
        REFERENCES public.event_entries (event_entry_id)
            ON DELETE CASCADE,
    username VARCHAR(32) NOT NULL
        REFERENCES public.agenda_application_users (username)
            ON DELETE CASCADE,
    PRIMARY KEY (event_entry_id, username),
    added_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_event_entry_users_user
    ON public.event_entry_users (username);
