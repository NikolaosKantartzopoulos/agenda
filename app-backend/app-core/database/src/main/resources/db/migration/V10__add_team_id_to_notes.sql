ALTER TABLE public.note_entry
    ADD COLUMN team_id UUID;

ALTER TABLE public.note_folder
    ADD COLUMN team_id UUID;

-- 2) Add foreign keys to agenda_application_teams(team_id)
ALTER TABLE public.note_entry
    ADD CONSTRAINT fk_note_entry_team
        FOREIGN KEY (team_id)
            REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE;

ALTER TABLE public.note_folder
    ADD CONSTRAINT fk_note_folder_team
        FOREIGN KEY (team_id)
            REFERENCES public.agenda_application_teams (team_id)
            ON DELETE CASCADE;
