-- Fictional records for a local demo. The bootstrap creates the team and account first.
SET LOCAL TIME ZONE 'UTC';

CREATE TEMP TABLE demo_seed_team ON COMMIT DROP AS
SELECT currently_active_team AS team_id, username
FROM public.agenda_application_users
WHERE username = 'admin';

WITH series AS (
    INSERT INTO public.event_entry_series (team_id, series_title)
    SELECT team_id, 'Neighborhood garden' FROM demo_seed_team
    RETURNING event_series_id
), events AS (
    INSERT INTO public.event_entries
        (event_series_id, event_title, event_datetime, event_end_datetime, note, location_label)
    SELECT event_series_id, title, starts_at, starts_at + INTERVAL '1 hour', note, 'Community garden'
    FROM series
    CROSS JOIN (VALUES
        ('Water the seedlings', CURRENT_DATE + TIME '17:00', 'Check the greenhouse trays.'),
        ('Garden bed preparation', CURRENT_DATE + 2 + TIME '10:00', 'Plan the raised beds and label the herbs.')
    ) AS sample(title, starts_at, note)
    RETURNING event_entry_id
)
INSERT INTO public.event_entry_users (event_entry_id, username)
SELECT event_entry_id, username FROM events CROSS JOIN demo_seed_team;

WITH folder AS (
    INSERT INTO public.note_folder (team_id, title)
    SELECT team_id, 'Garden plans' FROM demo_seed_team
    RETURNING uuid, team_id
)
INSERT INTO public.note_entry (team_id, note_folder_uuid, title, body)
SELECT team_id, uuid, 'Spring planting checklist', 'Choose seeds, label the trays, and plan two watering days.'
FROM folder;

INSERT INTO public.targets (id, team_id, username, description, period, success_dates)
SELECT gen_random_uuid(), team_id, username, 'Take a walk after lunch', 'DAILY',
       json_build_array(CURRENT_DATE - 2, CURRENT_DATE - 1)::text
FROM demo_seed_team;

WITH category AS (
    INSERT INTO public.shopping_category (team_id, shopping_category_display_name)
    SELECT team_id, 'Garden and kitchen' FROM demo_seed_team
    RETURNING shopping_category_id
), subcategory AS (
    INSERT INTO public.shopping_subcategory (shopping_category_id, shopping_subcategory_display_name)
    SELECT shopping_category_id, 'Market supplies' FROM category
    RETURNING shopping_subcategory_id
)
INSERT INTO public.shopping_item (shopping_subcategory_id, shopping_item_display_name, is_selected)
SELECT shopping_subcategory_id, item, selected
FROM subcategory CROSS JOIN (VALUES ('Cherry tomatoes', TRUE), ('Chickpeas', TRUE), ('Basil', FALSE)) AS items(item, selected);

INSERT INTO public.recipes (team_id, title, ingredients, "method", favorite)
SELECT team_id, 'Chickpea and tomato salad',
       'Chickpeas, cherry tomatoes, lemon, parsley, and olive oil.',
       'Toss the vegetables and chickpeas with the lemon and olive oil.', TRUE
FROM demo_seed_team;

WITH category AS (
    INSERT INTO public.financial_categories (category_id, team_id, display_name, transaction_type)
    SELECT gen_random_uuid(), team_id, 'Household', 'EXPENSE' FROM demo_seed_team
    RETURNING category_id, team_id
), subcategory AS (
    INSERT INTO public.financial_subcategories (subcategory_id, category_id, team_id, display_name)
    SELECT gen_random_uuid(), category_id, team_id, 'Groceries' FROM category
    RETURNING subcategory_id, team_id
), budget AS (
    INSERT INTO public.financial_budget_entries
        (budget_entry_id, team_id, subcategory_id, expected_annual_amount, frequency)
    SELECT gen_random_uuid(), team_id, subcategory_id, 1800, 'ONGOING' FROM subcategory
    RETURNING budget_entry_id, team_id, subcategory_id
)
INSERT INTO public.financial_transactions
    (transaction_id, team_id, subcategory_id, budget_entry_id, username, amount, type, transaction_date, note)
SELECT gen_random_uuid(), budget.team_id, subcategory_id, budget_entry_id, username, amount, 'EXPENSE', spent_at, note
FROM budget JOIN demo_seed_team ON demo_seed_team.team_id = budget.team_id
CROSS JOIN (VALUES
    (22.40, CURRENT_DATE + TIME '09:00', 'Market trip'),
    (36.80, CURRENT_DATE - 2 + TIME '11:00', 'Weekly groceries'),
    (19.25, CURRENT_DATE - 7 + TIME '16:00', 'Pantry restock')
) AS samples(amount, spent_at, note);

WITH account AS (
    INSERT INTO public.treasury_account (account_id, team_id, display_name, owner_username)
    SELECT gen_random_uuid(), team_id, 'Everyday account', username FROM demo_seed_team
    RETURNING account_id, team_id
)
INSERT INTO public.treasury_snapshot
    (snapshot_id, team_id, references_snapshot_date, account_id, amount)
SELECT gen_random_uuid(), team_id, CURRENT_DATE - days_ago, account_id, balance
FROM account CROSS JOIN (VALUES (7, 540.00), (3, 510.50), (0, 488.10)) AS samples(days_ago, balance);

INSERT INTO public.health_food_entries (team_id, title, emoji, body)
SELECT team_id, 'Plain yogurt, 150 g', '🥣',
       '{"kcal":110,"protein":12,"carbs":8,"fat":3,"fiber":0,"details":{"calciumMilligrams":175}}'::jsonb
FROM demo_seed_team;

INSERT INTO public.health_daily_logs
    (team_id, username, log_date, calories_consumed, fat_grams, protein_grams, carbs_grams, fiber_grams, diet_description)
SELECT team_id, username, CURRENT_DATE - days_ago, kcal, fat, protein, carbs, fiber, meals
FROM demo_seed_team CROSS JOIN (VALUES
    (1, 1960, 68, 104, 233, 27, 'Oats, chickpea salad, and vegetable soup'),
    (2, 1890, 64, 101, 225, 24, 'Yogurt with fruit, lentil soup, and roasted vegetables')
) AS samples(days_ago, kcal, fat, protein, carbs, fiber, meals);

INSERT INTO public.fruits_and_vegetables_seasons (name, name_gr, emoji, season_start_date, season_end_date, type)
VALUES ('Tomato', 'Ντομάτα', '🍅', CURRENT_DATE - 5, CURRENT_DATE + 30, 'Vegetables');

-- The sample dates already represent the first day.
INSERT INTO public.demo_date_rollover_runs (rollover_date) VALUES (CURRENT_DATE)
ON CONFLICT (rollover_date) DO NOTHING;
