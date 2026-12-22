DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1
            FROM pg_constraint
            WHERE conname = 'uq_treasury_snapshot_team_date_account'
        ) THEN
            ALTER TABLE public.treasury_snapshot
                ADD CONSTRAINT uq_treasury_snapshot_team_date_account
                    UNIQUE (team_id, references_snapshot_date, account_id);
        END IF;
    END$$;
