-- V1__create_db_tables.sql
-- Baseline schema: auth (users/teams/memberships), refresh tokens, financials, yearly budget, treasury

-- ─────────────────────────────────────────────────────────────────────────────
-- Setup
-- ─────────────────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ─────────────────────────────────────────────────────────────────────────────
-- Users
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.agenda_application_users
(
    username              VARCHAR(32) PRIMARY KEY,
    display_name          VARCHAR(64),
    password              VARCHAR(100) NOT NULL,
    email                 VARCHAR(64),
    timezone              VARCHAR(64)           DEFAULT 'UTC',

    created_at            TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at         TIMESTAMPTZ,
    password_updated_at   TIMESTAMPTZ,

    primary_color_hex     VARCHAR(7)            DEFAULT '#1976d2',
    secondary_color_hex   VARCHAR(7)            DEFAULT '#ffffff',

    fitness_active        BOOLEAN               DEFAULT FALSE,
    currently_active_team UUID
);

-- Enforce unique email ignoring case
CREATE UNIQUE INDEX IF NOT EXISTS uq_agenda_users_email_ci
    ON public.agenda_application_users (LOWER(email));

-- ─────────────────────────────────────────────────────────────────────────────
-- Teams
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.agenda_application_teams
(
    team_id    UUID PRIMARY KEY,
    team_name  VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- User ↔ Team (membership + invites)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_teams
(
    username     VARCHAR(32) NOT NULL
        REFERENCES public.agenda_application_users (username)
            ON DELETE CASCADE,

    team_id      UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    -- Team-scoped role
    role         VARCHAR(16) NOT NULL DEFAULT 'TEAM_ROLE_USER'
        CHECK (role IN ('TEAM_ROLE_USER', 'TEAM_ROLE_ADMIN')),

    -- Membership lifecycle
    status       VARCHAR(16) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('INVITED', 'ACTIVE', 'DECLINED', 'REMOVED')),

    invited_by   VARCHAR(32)
                             REFERENCES public.agenda_application_users (username)
                                 ON DELETE SET NULL,

    invited_at   TIMESTAMPTZ,
    responded_at TIMESTAMPTZ,

    -- Optional note sent with invite
    invite_note  VARCHAR(200),

    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT pk_user_teams PRIMARY KEY (username, team_id),

    -- If status = INVITED → both invited_at and invited_by are required.
    -- If status <> INVITED → no restriction; we keep invite audit fields.
    CONSTRAINT chk_invited_fields
        CHECK (
            status <> 'INVITED'
                OR (invited_at IS NOT NULL AND invited_by IS NOT NULL)
            ),

    -- responded_at must be null or ≥ invited_at when present
    CONSTRAINT chk_responded_fields
        CHECK (
            status = 'INVITED'
                OR responded_at IS NULL
                OR invited_at IS NULL
                OR responded_at >= invited_at
            )
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_user_teams_user_all
    ON public.user_teams (username);

CREATE INDEX IF NOT EXISTS idx_user_teams_team_active
    ON public.user_teams (team_id)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_user_teams_user_invited
    ON public.user_teams (username)
    WHERE status = 'INVITED';

CREATE INDEX IF NOT EXISTS idx_user_teams_team_invited
    ON public.user_teams (team_id)
    WHERE status = 'INVITED';

-- ─────────────────────────────────────────────────────────────────────────────
-- Refresh tokens (opaque, hashed, rotation chain)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.auth_refresh_tokens
(
    id               BIGSERIAL PRIMARY KEY,

    -- FK to agenda_application_users(username)
    username         VARCHAR(32) NOT NULL
        REFERENCES public.agenda_application_users (username)
            ON DELETE CASCADE,

    -- Token identity & rotation
    jti              UUID        NOT NULL UNIQUE,
    root_jti         UUID        NOT NULL,
    replaced_by_jti  UUID,

    -- SHA-256 hex (64 chars)
    token_hash       VARCHAR(64) NOT NULL,

    -- Lifecycle
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at       TIMESTAMPTZ NOT NULL,
    revoked_at       TIMESTAMPTZ,

    -- Diagnostics
    user_agent       TEXT,

    -- Constraints
    CONSTRAINT fk_refresh_replaced_by
        FOREIGN KEY (replaced_by_jti) REFERENCES public.auth_refresh_tokens (jti),
    CONSTRAINT chk_refresh_expires_after_create
        CHECK (expires_at > created_at),
    CONSTRAINT chk_refresh_revoked_after_create
        CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_refresh_username
    ON public.auth_refresh_tokens (username);

CREATE INDEX IF NOT EXISTS idx_refresh_root_family
    ON public.auth_refresh_tokens (root_jti);

CREATE INDEX IF NOT EXISTS idx_refresh_expires_at
    ON public.auth_refresh_tokens (expires_at);

-- Active tokens per user (no volatile now())
CREATE INDEX IF NOT EXISTS idx_refresh_active_partial
    ON public.auth_refresh_tokens (username, expires_at)
    WHERE revoked_at IS NULL;

-- ─────────────────────────────────────────────────────────────────────────────
-- Financial categories (team-scoped)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.financial_categories
(
    category_id      UUID PRIMARY KEY,
    team_id          UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    display_name     VARCHAR(32) NOT NULL,

    -- instead of enum: VARCHAR + CHECK
    transaction_type VARCHAR(16) NOT NULL
        CHECK (transaction_type IN ('INCOME', 'EXPENSE')),

    hex_color        VARCHAR(7),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_category_hex_color
        CHECK (hex_color IS NULL OR hex_color ~ '^#[0-9A-Fa-f]{6}$')
);

-- Case-insensitive uniqueness for category names per team
CREATE UNIQUE INDEX IF NOT EXISTS uq_category_name_per_team_ci
    ON public.financial_categories (team_id, LOWER(display_name));

CREATE INDEX IF NOT EXISTS idx_fin_cat_team
    ON public.financial_categories (team_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Financial subcategories (per category, per team)
-- If owner_username is set, UI/app can use the owner's primary_color_hex;
-- otherwise use this row's hex_color.
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.financial_subcategories
(
    subcategory_id UUID PRIMARY KEY,

    category_id    UUID        NOT NULL
        REFERENCES public.financial_categories (category_id)
            ON DELETE CASCADE,

    team_id        UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    display_name   VARCHAR(64) NOT NULL,

    -- Optional explicit color for the subcategory (fallback when no owner)
    hex_color      VARCHAR(7),

    -- Optional owner whose primary_color_hex can serve as the effective color
    owner_username VARCHAR(32)
                               REFERENCES public.agenda_application_users (username)
                                   ON DELETE SET NULL,

    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_subcat_hex_color
        CHECK (hex_color IS NULL OR hex_color ~ '^#[0-9A-Fa-f]{6}$')
);

-- Case-insensitive uniqueness for subcategory names within a category
CREATE UNIQUE INDEX IF NOT EXISTS uq_subcat_name_per_category_ci
    ON public.financial_subcategories (category_id, LOWER(display_name));

CREATE INDEX IF NOT EXISTS idx_fin_subcat_category
    ON public.financial_subcategories (category_id);

CREATE INDEX IF NOT EXISTS idx_fin_subcat_team
    ON public.financial_subcategories (team_id);

-- Helpful for querying by owner
CREATE INDEX IF NOT EXISTS idx_fin_subcat_owner
    ON public.financial_subcategories (owner_username);

-- ─────────────────────────────────────────────────────────────────────────────
-- Budget entries (expected, yearly, team-scoped, optional user ownership)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.budget_entries
(
    budget_entry_id         UUID PRIMARY KEY,

    team_id                 UUID           NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    subcategory_id          UUID           NOT NULL
        REFERENCES public.financial_subcategories (subcategory_id)
            ON DELETE CASCADE,

    username                VARCHAR(32)
                                           REFERENCES public.agenda_application_users (username)
                                               ON DELETE SET NULL,

    expected_annual_amount  NUMERIC(12, 2) NOT NULL
        CHECK (expected_annual_amount >= 0),

    -- instead of enum: VARCHAR + CHECK
    frequency               VARCHAR(16)    NOT NULL
        CHECK (frequency IN ('PER_YEAR', 'ONGOING', 'ONE_OFF')),

    invert_transaction_type BOOLEAN        NOT NULL DEFAULT FALSE,
    notes                   TEXT,

    created_at              TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ    NOT NULL DEFAULT now()
);

-- Uniqueness per (team, subcategory, user-or-ALL)
CREATE UNIQUE INDEX IF NOT EXISTS uq_budget_uniqueness_year
    ON public.budget_entries (team_id, subcategory_id, COALESCE(username, '__ALL__'::varchar(32)));

CREATE INDEX IF NOT EXISTS idx_budget_user
    ON public.budget_entries (username);

-- ─────────────────────────────────────────────────────────────────────────────
-- Financial transactions (actuals, team-scoped, optional user)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.financial_transactions
(
    transaction_id   UUID PRIMARY KEY,

    team_id          UUID           NOT NULL
        REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE,

    subcategory_id   UUID           NOT NULL
        REFERENCES public.financial_subcategories (subcategory_id)
            ON DELETE RESTRICT, -- 🔒 cannot delete subcategory if transactions exist

    budget_entry_id  UUID
        REFERENCES public.budget_entries (budget_entry_id)
            ON DELETE RESTRICT, -- 🔒 cannot delete budget-entry if transactions exist

    username         VARCHAR(32)
                                    REFERENCES public.agenda_application_users (username)
                                        ON DELETE SET NULL,

    amount           NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),

    type             VARCHAR(16)    NOT NULL
        CHECK (type IN ('INCOME', 'EXPENSE')),

    transaction_date TIMESTAMPTZ    NOT NULL DEFAULT now(),
    note             TEXT,

    created_at       TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tx_team_date
    ON public.financial_transactions (team_id, transaction_date DESC);

CREATE INDEX IF NOT EXISTS idx_tx_subcategory
    ON public.financial_transactions (subcategory_id);

CREATE INDEX IF NOT EXISTS idx_tx_budget_entry
    ON public.financial_transactions (budget_entry_id);

CREATE INDEX IF NOT EXISTS idx_tx_user
    ON public.financial_transactions (username);

CREATE INDEX IF NOT EXISTS idx_tx_type
    ON public.financial_transactions (type);

-- ─────────────────────────────────────────────────────────────────────────────
-- Yearly budget (header + lines)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.yearly_budget (
                                                    yearly_budget_id UUID PRIMARY KEY,
                                                    team_id          UUID NOT NULL
                                                        REFERENCES public.agenda_application_teams (team_id) ON DELETE CASCADE,
                                                    fiscal_year      INT  NOT NULL CHECK (fiscal_year BETWEEN 2000 AND 2100),
                                                    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
                                                    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- unique (team_id, fiscal_year)
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'uq_yearly_budget_team_year'
        ) THEN
            ALTER TABLE public.yearly_budget
                ADD CONSTRAINT uq_yearly_budget_team_year UNIQUE (team_id, fiscal_year);
        END IF;
    END$$;

-- helpful index
CREATE INDEX IF NOT EXISTS idx_yb_team_year
    ON public.yearly_budget (team_id, fiscal_year);

CREATE TABLE IF NOT EXISTS public.yearly_budget_lines (
                                                          yearly_budget_line_id UUID PRIMARY KEY,
                                                          yearly_budget_id      UUID NOT NULL,
                                                          budget_entry_id       UUID NOT NULL,
                                                          amount_planned        NUMERIC(12,2) NOT NULL CHECK (amount_planned >= 0),
                                                          created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
                                                          updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- FK to header
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'fk_ybl_header'
        ) THEN
            ALTER TABLE public.yearly_budget_lines
                ADD CONSTRAINT fk_ybl_header
                    FOREIGN KEY (yearly_budget_id)
                        REFERENCES public.yearly_budget (yearly_budget_id)
                        ON DELETE CASCADE;
        END IF;
    END$$;

-- FK to budget_entries (reference the PK column!)
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'fk_ybl_budget_entry'
        ) THEN
            ALTER TABLE public.yearly_budget_lines
                ADD CONSTRAINT fk_ybl_budget_entry
                    FOREIGN KEY (budget_entry_id)
                        REFERENCES public.budget_entries (budget_entry_id)
                        ON DELETE RESTRICT;
        END IF;
    END$$;

-- One line per (header, entry)
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'uq_yearly_budget_line'
        ) THEN
            ALTER TABLE public.yearly_budget_lines
                ADD CONSTRAINT uq_yearly_budget_line
                    UNIQUE (yearly_budget_id, budget_entry_id);
        END IF;
    END$$;

-- indexes
CREATE INDEX IF NOT EXISTS idx_ybl_header ON public.yearly_budget_lines (yearly_budget_id);
CREATE INDEX IF NOT EXISTS idx_ybl_entry  ON public.yearly_budget_lines (budget_entry_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Treasury (accounts + daily snapshots)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.treasury_account
(
    account_id    UUID PRIMARY KEY,
    team_id       UUID        NOT NULL
        REFERENCES public.agenda_application_teams (team_id) ON DELETE CASCADE,
    display_name  VARCHAR(64) NOT NULL,
    currency_code VARCHAR(3)  DEFAULT 'EUR',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    owner_username VARCHAR(32)
                              REFERENCES public.agenda_application_users (username)
                                  ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_treasury_account_team_name
    ON public.treasury_account (team_id, lower(display_name));

CREATE TABLE IF NOT EXISTS public.treasury_snapshot
(
    snapshot_id              UUID PRIMARY KEY,
    team_id                  UUID           NOT NULL
        REFERENCES public.agenda_application_teams (team_id) ON DELETE CASCADE,
    references_snapshot_date DATE           NOT NULL, -- e.g. 2025-10-01
    account_id               UUID           NOT NULL
        REFERENCES public.treasury_account (account_id) ON DELETE CASCADE,
    amount                   NUMERIC(14, 2) NOT NULL, -- how much was available
    created_at               TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_treasury_snapshot_team_date
    ON public.treasury_snapshot (team_id, references_snapshot_date DESC);
