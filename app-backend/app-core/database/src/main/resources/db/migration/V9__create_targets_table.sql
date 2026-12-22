CREATE TYPE target_period AS ENUM ('DAILY', 'WEEKLY', 'LONG_TERM');

CREATE TABLE public.targets (
                         id              uuid PRIMARY KEY,
                         team_id         uuid        NOT NULL
                             REFERENCES public.agenda_application_teams (team_id)
                                 ON DELETE CASCADE,
                         username        varchar(32)
                                                     REFERENCES public.agenda_application_users (username)
                                                         ON DELETE SET NULL,

                         description     text        NOT NULL,

    -- Use VARCHAR + CHECK instead of PG enum
                         period          varchar(16) NOT NULL
                             CHECK (period IN ('DAILY', 'WEEKLY', 'LONG_TERM')),

                         emoji           text        NOT NULL DEFAULT '🏆',
                         success_dates   text        NOT NULL DEFAULT '[]',

                         created_at      timestamptz NOT NULL DEFAULT now(),
                         updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Helpful indexes for queries
CREATE INDEX IF NOT EXISTS idx_targets_team
    ON public.targets (team_id);

CREATE INDEX IF NOT EXISTS idx_targets_username
    ON public.targets (username);

CREATE INDEX IF NOT EXISTS idx_targets_team_user
    ON public.targets (team_id, username);
