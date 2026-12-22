-- V33__create_notes_tables.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================
-- note_entry
-- =========================================================
CREATE TABLE note_entry
(
    uuid                 UUID         NOT NULL PRIMARY KEY DEFAULT uuid_generate_v4(),
    title                VARCHAR(255) NOT NULL,
    body                 TEXT         NULL,
    team_wide_visibility BOOLEAN      NOT NULL             DEFAULT TRUE,
    created_at           TIMESTAMPTZ  NOT NULL             DEFAULT NOW(),
    updated_at           TIMESTAMPTZ  NOT NULL             DEFAULT NOW()
);

CREATE INDEX idx_note_entry_team_wide_visibility
    ON note_entry (team_wide_visibility);

CREATE INDEX idx_note_entry_created_at
    ON note_entry (created_at);

-- =========================================================
-- note_folder
-- =========================================================
CREATE TABLE note_folder
(
    uuid       UUID         NOT NULL PRIMARY KEY DEFAULT uuid_generate_v4(),
    title      VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL             DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL             DEFAULT NOW()
);

CREATE INDEX idx_note_folder_title
    ON note_folder (title);

-- =========================================================
-- note_folder_note_entry (many-to-many link)
-- =========================================================
CREATE TABLE note_folder_note_entry
(
    note_folder_uuid UUID        NOT NULL,
    note_entry_uuid  UUID        NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (note_folder_uuid, note_entry_uuid),
    CONSTRAINT fk_note_folder_note_entry_folder
        FOREIGN KEY (note_folder_uuid)
            REFERENCES note_folder (uuid)
            ON DELETE CASCADE,
    CONSTRAINT fk_note_folder_note_entry_entry
        FOREIGN KEY (note_entry_uuid)
            REFERENCES note_entry (uuid)
            ON DELETE CASCADE
);

CREATE INDEX idx_note_folder_note_entry_entry
    ON note_folder_note_entry (note_entry_uuid);
