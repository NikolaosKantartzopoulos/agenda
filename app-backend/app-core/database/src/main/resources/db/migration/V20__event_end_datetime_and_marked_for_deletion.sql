ALTER TABLE public.event_entries
    ADD COLUMN IF NOT EXISTS event_end_datetime TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS marked_for_deletion BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_event_entries_marked_for_deletion
    ON public.event_entries (marked_for_deletion, event_datetime)
    WHERE marked_for_deletion = true;
