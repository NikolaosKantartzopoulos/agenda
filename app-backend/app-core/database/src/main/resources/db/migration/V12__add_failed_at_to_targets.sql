-- Long-term goals marked as failed (hidden from main goals list).

ALTER TABLE public.targets
    ADD COLUMN failed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_targets_team_user_failed
    ON public.targets (team_id, username, failed_at)
    WHERE failed_at IS NOT NULL;
