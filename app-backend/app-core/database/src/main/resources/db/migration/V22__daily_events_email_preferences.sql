ALTER TABLE public.agenda_application_users
    ADD COLUMN daily_events_email_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN daily_events_email_hour integer NOT NULL DEFAULT 8
        CHECK (daily_events_email_hour BETWEEN 0 AND 23),
    ADD COLUMN daily_events_email_last_sent_date date;
