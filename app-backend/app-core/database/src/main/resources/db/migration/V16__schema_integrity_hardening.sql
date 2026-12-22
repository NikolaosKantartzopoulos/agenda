-- V16: schema integrity hardening
-- - Auth: FK on currently_active_team
-- - Notes: team_id NOT NULL, one folder per note (note_folder_uuid FK), drop M2M join table
-- - Targets: drop unused target_period enum (column is varchar + CHECK from V9)

-- ─────────────────────────────────────────────────────────────────────────────
-- Auth: currently_active_team → teams (orphan prevention on team delete)
-- ─────────────────────────────────────────────────────────────────────────────
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'fk_agenda_users_currently_active_team'
        ) THEN
            ALTER TABLE public.agenda_application_users
                ADD CONSTRAINT fk_agenda_users_currently_active_team
                    FOREIGN KEY (currently_active_team)
                        REFERENCES public.agenda_application_teams (team_id)
                        ON DELETE SET NULL;
        END IF;
    END$$;

-- ─────────────────────────────────────────────────────────────────────────────
-- Notes: backfill team_id, enforce NOT NULL
-- ─────────────────────────────────────────────────────────────────────────────
DELETE FROM public.note_folder_note_entry AS j
    USING public.note_folder AS f,
        public.note_entry AS e
WHERE j.note_folder_uuid = f.uuid
  AND j.note_entry_uuid = e.uuid
  AND f.team_id IS DISTINCT FROM e.team_id;

UPDATE public.note_entry AS ne
SET team_id = f.team_id
FROM public.note_folder_note_entry AS j
         JOIN public.note_folder AS f ON f.uuid = j.note_folder_uuid
WHERE ne.uuid = j.note_entry_uuid
  AND ne.team_id IS NULL
  AND f.team_id IS NOT NULL;

UPDATE public.note_folder AS nf
SET team_id = ne.team_id
FROM public.note_folder_note_entry AS j
         JOIN public.note_entry AS ne ON ne.uuid = j.note_entry_uuid
WHERE nf.uuid = j.note_folder_uuid
  AND nf.team_id IS NULL
  AND ne.team_id IS NOT NULL;

-- Single-team deployments: assign the only team to legacy rows still missing team_id
UPDATE public.note_entry
SET team_id = (SELECT t.team_id FROM public.agenda_application_teams AS t LIMIT 1)
WHERE team_id IS NULL
  AND (SELECT COUNT(*) FROM public.agenda_application_teams) = 1;

UPDATE public.note_folder
SET team_id = (SELECT t.team_id FROM public.agenda_application_teams AS t LIMIT 1)
WHERE team_id IS NULL
  AND (SELECT COUNT(*) FROM public.agenda_application_teams) = 1;

DO $$
    BEGIN
        IF EXISTS (SELECT 1 FROM public.note_entry WHERE team_id IS NULL) THEN
            RAISE EXCEPTION 'V16: note_entry rows with NULL team_id remain; backfill manually before re-running';
        END IF;
        IF EXISTS (SELECT 1 FROM public.note_folder WHERE team_id IS NULL) THEN
            RAISE EXCEPTION 'V16: note_folder rows with NULL team_id remain; backfill manually before re-running';
        END IF;
    END$$;

ALTER TABLE public.note_entry
    ALTER COLUMN team_id SET NOT NULL;

ALTER TABLE public.note_folder
    ALTER COLUMN team_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_note_entry_team
    ON public.note_entry (team_id);

CREATE INDEX IF NOT EXISTS idx_note_folder_team
    ON public.note_folder (team_id);

DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'uq_note_folder_team'
        ) THEN
            ALTER TABLE public.note_folder
                ADD CONSTRAINT uq_note_folder_team UNIQUE (uuid, team_id);
        END IF;
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'uq_note_entry_team'
        ) THEN
            ALTER TABLE public.note_entry
                ADD CONSTRAINT uq_note_entry_team UNIQUE (uuid, team_id);
        END IF;
    END$$;

-- ─────────────────────────────────────────────────────────────────────────────
-- Notes: one folder per note — collapse join table into note_entry.note_folder_uuid
-- ─────────────────────────────────────────────────────────────────────────────

-- Keep a single folder link per note (earliest link wins)
DELETE FROM public.note_folder_note_entry AS j
WHERE (j.note_entry_uuid, j.note_folder_uuid) NOT IN (
    SELECT note_entry_uuid, note_folder_uuid
    FROM (
        SELECT DISTINCT ON (note_entry_uuid)
            note_entry_uuid,
            note_folder_uuid
        FROM public.note_folder_note_entry
        ORDER BY note_entry_uuid, created_at ASC, note_folder_uuid ASC
    ) AS keepers
);

-- Legacy rows: note without any folder link → create a folder (same as createNoteWithOwnFolder)
DO $$
DECLARE
    r RECORD;
    fid UUID;
BEGIN
    FOR r IN
        SELECT ne.uuid, ne.team_id, ne.title, ne.created_at, ne.updated_at
        FROM public.note_entry AS ne
        WHERE NOT EXISTS (
            SELECT 1
            FROM public.note_folder_note_entry AS j
            WHERE j.note_entry_uuid = ne.uuid
        )
    LOOP
        fid := gen_random_uuid();
        INSERT INTO public.note_folder (uuid, title, team_id, created_at, updated_at)
        VALUES (
            fid,
            r.title,
            r.team_id,
            COALESCE(r.created_at, NOW()),
            COALESCE(r.updated_at, NOW())
        );
        INSERT INTO public.note_folder_note_entry (note_folder_uuid, note_entry_uuid, created_at)
        VALUES (fid, r.uuid, NOW());
    END LOOP;
END $$;

ALTER TABLE public.note_entry
    ADD COLUMN IF NOT EXISTS note_folder_uuid UUID;

UPDATE public.note_entry AS ne
SET note_folder_uuid = j.note_folder_uuid
FROM public.note_folder_note_entry AS j
WHERE ne.uuid = j.note_entry_uuid
  AND ne.note_folder_uuid IS DISTINCT FROM j.note_folder_uuid;

DO $$
    BEGIN
        IF EXISTS (SELECT 1 FROM public.note_entry WHERE note_folder_uuid IS NULL) THEN
            RAISE EXCEPTION 'V16: note_entry rows without a folder remain; fix data manually before re-running';
        END IF;
    END$$;

ALTER TABLE public.note_entry
    ALTER COLUMN note_folder_uuid SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_note_entry_folder
    ON public.note_entry (note_folder_uuid);

DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'fk_note_entry_folder_team'
        ) THEN
            ALTER TABLE public.note_entry
                ADD CONSTRAINT fk_note_entry_folder_team
                    FOREIGN KEY (note_folder_uuid, team_id)
                        REFERENCES public.note_folder (uuid, team_id)
                        ON DELETE CASCADE;
        END IF;
    END$$;

DROP TABLE IF EXISTS public.note_folder_note_entry;

-- Standardize UUID defaults (pgcrypto from V1; drop uuid-ossp dependency from V6)
ALTER TABLE public.note_entry
    ALTER COLUMN uuid SET DEFAULT gen_random_uuid();

ALTER TABLE public.note_folder
    ALTER COLUMN uuid SET DEFAULT gen_random_uuid();

DROP EXTENSION IF EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────────────────────
-- Targets: V9 created target_period enum but the column uses varchar + CHECK
-- ─────────────────────────────────────────────────────────────────────────────
DROP TYPE IF EXISTS public.target_period;
