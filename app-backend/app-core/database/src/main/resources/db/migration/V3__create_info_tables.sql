CREATE TABLE fruits_and_vegetables_seasons
(
    name              VARCHAR(100) PRIMARY KEY,
    name_gr           VARCHAR(100) NOT NULL,
    emoji             VARCHAR(10),                -- 🥑🍊 etc.
    season_start_date TIMESTAMPTZ  NOT NULL,
    season_end_date   TIMESTAMPTZ  NOT NULL,
    type              VARCHAR(50)  NOT NULL,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
