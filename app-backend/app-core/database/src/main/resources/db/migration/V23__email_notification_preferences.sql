ALTER TABLE public.agenda_application_users
    ADD COLUMN new_event_email_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN schedule_change_email_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN weekly_agenda_email_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN tomorrow_updates_email_enabled boolean NOT NULL DEFAULT false,
    ADD COLUMN weekly_agenda_email_last_sent_date date,
    ADD COLUMN tomorrow_updates_email_last_sent_date date;
