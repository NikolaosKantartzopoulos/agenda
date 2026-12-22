package gr.rtlan.schedule.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Configuration
@Profile("dev")
public class OpenApiConfig {

    private static final String COOKIE_AUTH = "cookieAuth";
    private static final String X_TAG_GROUPS = "x-tagGroups";

    @Bean
    public OpenAPI scheduleOpenApi() {
        OpenAPI openApi = new OpenAPI()
            .info(new Info()
                .title("Schedule API")
                .version("v1")
                .description("""
                    REST API for the Schedule application.

                    Most module endpoints (finances, notes, shopping, calendar, recipes, health, targets) \
                    resolve the team from the authenticated user's currently active team. Switch active team \
                    via POST /api/v1/users/me/active-team before cross-team actions.

                    Team administration endpoints keep {teamId} in the path.""")
                .contact(new Contact().name("Schedule")))
            .addSecurityItem(new SecurityRequirement().addList(COOKIE_AUTH))
            .components(new Components()
                .addSecuritySchemes(COOKIE_AUTH, new SecurityScheme()
                    .type(SecurityScheme.Type.APIKEY)
                    .in(SecurityScheme.In.COOKIE)
                    .name("access_token")
                    .description("JWT access token cookie set by POST /api/v1/auth/login")))
            .tags(List.of(
                tag("Auth · Session", "Login, logout, refresh, and signup."),
                tag("Auth · Me", "Current user context and profile."),
                tag("Auth · Teams", "Team creation, invites, members, and active team."),
                tag("Finances · Categories", "Expense/income categories."),
                tag("Finances · Subcategories", "Category subcategories."),
                tag("Finances · Budget Entries", "Budget line entries linked to subcategories."),
                tag("Finances · Transactions", "Create, update, and delete transactions."),
                tag("Finances · Transaction Browse", "Search, filter, and list transactions."),
                tag("Finances · Context", "Finances UI context payloads."),
                tag("Finances · Compare", "Category/subcategory comparisons."),
                tag("Finances · Treasury", "Team treasury balances and movements."),
                tag("Finances · Spend Reports", "Per-user spend reports."),
                tag("Finances · Monthly Reports", "Built monthly report snapshots."),
                tag("Finances · Monthly Expenses", "Rolling monthly expense summaries."),
                tag("Finances · Analysis", "Budget analysis queries."),
                tag("Finances · Yearly Budgets", "Yearly budget headers, lines, and trees."),
                tag("Notes · Query", "List and read notes and folders."),
                tag("Notes · Create", "Create notes and folders."),
                tag("Notes · Update", "Update notes, folders, and metadata."),
                tag("Notes · Delete", "Delete notes and folders."),
                tag("Shopping · Query", "Shopping tree and lookups."),
                tag("Shopping · Commands", "Create, update, and delete shopping entities."),
                tag("Calendar · Query", "Calendar views and ranges."),
                tag("Calendar · Commands", "Create, update, delete events and series."),
                tag("Calendar · Event Query", "Single event lookups."),
                tag("Recipes · Query", "List and read recipes."),
                tag("Recipes · Commands", "Create, update, and delete recipes."),
                tag("Health · Daily Logs", "Read daily health logs."),
                tag("Health · Daily Log Commands", "Create, update, and delete daily logs."),
                tag("Health · Settings", "User targets and macro nutrient ranges."),
                tag("Targets · Query", "List and read personal goals."),
                tag("Targets · Commands", "Create, update, complete, and delete goals."),
                tag("Info · Seasons", "Seasonal fruits and vegetables reference data.")
            ));

        openApi.addExtension(X_TAG_GROUPS, tagGroups());
        return openApi;
    }

    private static List<Map<String, Object>> tagGroups() {
        return List.of(
            group("Auth", "Auth · Session", "Auth · Me", "Auth · Teams"),
            group("Finances",
                "Finances · Categories",
                "Finances · Subcategories",
                "Finances · Budget Entries",
                "Finances · Transactions",
                "Finances · Transaction Browse",
                "Finances · Context",
                "Finances · Compare",
                "Finances · Treasury",
                "Finances · Spend Reports",
                "Finances · Monthly Reports",
                "Finances · Monthly Expenses",
                "Finances · Analysis",
                "Finances · Yearly Budgets"
            ),
            group("Notes", "Notes · Query", "Notes · Create", "Notes · Update", "Notes · Delete"),
            group("Shopping", "Shopping · Query", "Shopping · Commands"),
            group("Calendar", "Calendar · Query", "Calendar · Commands", "Calendar · Event Query"),
            group("Recipes", "Recipes · Query", "Recipes · Commands"),
            group("Health", "Health · Daily Logs", "Health · Daily Log Commands", "Health · Settings"),
            group("Targets", "Targets · Query", "Targets · Commands"),
            group("Info", "Info · Seasons")
        );
    }

    private static Map<String, Object> group(String name, String... tags) {
        Map<String, Object> group = new LinkedHashMap<>();
        group.put("name", name);
        group.put("tags", List.of(tags));
        return group;
    }

    private static Tag tag(String name, String description) {
        return new Tag().name(name).description(description);
    }
}
