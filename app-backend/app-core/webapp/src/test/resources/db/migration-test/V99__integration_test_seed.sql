-- Integration-test seed. The test harness supplies a BCrypt hash generated for this run.
-- Active only when spring.flyway.locations includes classpath:db/migration-test (test profile).

INSERT INTO public.agenda_application_teams (team_id, team_name)
VALUES ('11111111-1111-1111-1111-111111111111', 'Integration Team')
ON CONFLICT (team_id) DO NOTHING;

INSERT INTO public.agenda_application_users (
    username,
    display_name,
    password,
    email,
    timezone,
    currently_active_team
)
VALUES (
    'integration-test',
    'Integration Test User',
    '${integration-test-password-hash}',
    'integration-test@example.com',
    'UTC',
    '11111111-1111-1111-1111-111111111111'
)
ON CONFLICT (username) DO NOTHING;

INSERT INTO public.agenda_user_teams (username, team_id, role, status)
VALUES ('integration-test', '11111111-1111-1111-1111-111111111111', 'TEAM_ROLE_ADMIN', 'ACTIVE')
ON CONFLICT (username, team_id) DO NOTHING;
