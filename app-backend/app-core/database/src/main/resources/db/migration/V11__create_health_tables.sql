-- Health / fitness: daily logs (per user within team), user targets, macro ranges

CREATE TABLE public.health_daily_logs (
    team_id             UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,
    username            VARCHAR(32) NOT NULL
        REFERENCES public.agenda_application_users (username)
            ON DELETE CASCADE,
    log_date            DATE        NOT NULL,

    weight              NUMERIC(4, 1),
    calories_consumed   INTEGER     NOT NULL,
    calories_burned     INTEGER     NOT NULL DEFAULT 0,
    fat_grams           NUMERIC(4, 1) NOT NULL,
    protein_grams       NUMERIC(4, 1) NOT NULL,
    carbs_grams         NUMERIC(4, 1) NOT NULL,
    fiber_grams         NUMERIC(4, 1) NOT NULL DEFAULT 0.0,

    avg_speed           NUMERIC(3, 1),
    max_speed           NUMERIC(3, 1),
    avg_hr              INTEGER,
    max_hr              INTEGER,
    hr_zone_z1          SMALLINT,
    hr_zone_z2          SMALLINT,
    hr_zone_z3          SMALLINT,
    hr_zone_z4          SMALLINT,
    hr_zone_z5          SMALLINT,
    moving_time         INTERVAL,
    total_time          INTERVAL,
    distance_km         NUMERIC(5, 2),
    elevation_gain      INTEGER,
    calories_per_min    NUMERIC(4, 2),

    route_description   TEXT,
    diet_description    TEXT,

    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (team_id, username, log_date)
);

CREATE INDEX IF NOT EXISTS idx_health_daily_logs_team_user_date
    ON public.health_daily_logs (team_id, username, log_date DESC);

CREATE TABLE public.health_user_targets (
    id                      BIGSERIAL PRIMARY KEY,
    team_id                 UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,
    username                VARCHAR(32) NOT NULL
        REFERENCES public.agenda_application_users (username)
            ON DELETE CASCADE,
    maintenance_calories    INTEGER     NOT NULL DEFAULT 2100,
    target_fiber_grams      INTEGER     NOT NULL DEFAULT 30,
    is_active               BOOLEAN     NOT NULL DEFAULT TRUE,
    hr_z1_max_bpm           INTEGER     NOT NULL DEFAULT 114,
    hr_z2_max_bpm           INTEGER     NOT NULL DEFAULT 134,
    hr_z3_max_bpm           INTEGER     NOT NULL DEFAULT 159,
    hr_z4_max_bpm           INTEGER     NOT NULL DEFAULT 185,
    hr_z5_max_bpm           INTEGER     NOT NULL DEFAULT 220,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_health_user_targets_team_user UNIQUE (team_id, username)
);

CREATE INDEX IF NOT EXISTS idx_health_user_targets_team_user
    ON public.health_user_targets (team_id, username);

CREATE TABLE public.health_macro_ranges (
    id              BIGSERIAL PRIMARY KEY,
    range_name      VARCHAR(50) NOT NULL,
    min_calories    INTEGER     NOT NULL,
    max_calories    INTEGER     NOT NULL,
    min_fat         INTEGER     NOT NULL,
    max_fat         INTEGER     NOT NULL,
    min_protein     INTEGER     NOT NULL,
    max_protein     INTEGER     NOT NULL,
    min_carbs       INTEGER     NOT NULL,
    max_carbs       INTEGER     NOT NULL,
    min_fiber       INTEGER     NOT NULL,
    max_fiber       INTEGER     NOT NULL
);

INSERT INTO public.health_macro_ranges (
    range_name, min_calories, max_calories,
    min_fat, max_fat, min_protein, max_protein, min_carbs, max_carbs,
    min_fiber, max_fiber
) VALUES
    ('Very Low', 0, 1699, 0, 44, 0, 89, 0, 129, 0, 20),
    ('Low', 1700, 1849, 45, 59, 90, 104, 130, 159, 15, 28),
    ('Normal/Maintenance', 1850, 2100, 60, 85, 105, 140, 160, 220, 20, 38),
    ('High', 2101, 2300, 86, 105, 141, 160, 221, 260, 22, 42),
    ('Surplus', 2301, 10000, 106, 1000, 161, 1000, 261, 10000, 8, 35);
