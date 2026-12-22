CREATE TABLE shopping_category (
                                   shopping_category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                   team_id              UUID NOT NULL REFERENCES agenda_application_teams(team_id) ON DELETE CASCADE,
                                   shopping_category_display_name TEXT NOT NULL,
                                   created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
                                   updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
                                   CONSTRAINT uq_category_per_team UNIQUE (team_id, shopping_category_display_name)
);
CREATE INDEX idx_category_team ON shopping_category(team_id);

-- Subcategories (unchanged structure; tied to category which is tied to team)
CREATE TABLE shopping_subcategory (
                                      shopping_subcategory_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                      shopping_subcategory_display_name TEXT NOT NULL,
                                      shopping_category_id UUID NOT NULL REFERENCES shopping_category(shopping_category_id) ON DELETE CASCADE,
                                      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                                      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                                      CONSTRAINT uq_subcat_per_cat UNIQUE (shopping_category_id, shopping_subcategory_display_name)
);
CREATE INDEX idx_subcategory_category ON shopping_subcategory(shopping_category_id);

-- Items (unchanged structure; tied to subcategory)
CREATE TABLE shopping_item (
                               shopping_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                               shopping_subcategory_id UUID NOT NULL REFERENCES shopping_subcategory(shopping_subcategory_id) ON DELETE CASCADE,
                               shopping_item_display_name TEXT NOT NULL,
                               shopping_item_emoji TEXT,
                               is_selected BOOLEAN NOT NULL DEFAULT FALSE,
                               times_touched INTEGER NOT NULL DEFAULT 0,
                               created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                               updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                               CONSTRAINT uq_item_per_sub UNIQUE (shopping_subcategory_id, shopping_item_display_name)
);
CREATE INDEX idx_item_subcategory ON shopping_item(shopping_subcategory_id);
