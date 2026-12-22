package gr.rtlan.schedule.auth.security;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;

/**
 * Gates global (non-team) admin mutations to configured usernames.
 * Reads {@code app.admin.usernames} and merges {@code app.info.seasons.admin-usernames} for compatibility.
 */
@Component
public class AppAdminAuthorization {

    private final Set<String> adminUsernames;

    public AppAdminAuthorization(
        @Value("${app.admin.usernames:}") String adminUsernamesProperty,
        @Value("${app.info.seasons.admin-usernames:}") String seasonsAdminUsernamesProperty
    ) {
        LinkedHashSet<String> merged = new LinkedHashSet<>();
        merged.addAll(parseUsernames(adminUsernamesProperty));
        merged.addAll(parseUsernames(seasonsAdminUsernamesProperty));
        this.adminUsernames = Set.copyOf(merged);
    }

    public boolean isAdmin(String username) {
        return username != null
            && !username.isBlank()
            && adminUsernames.contains(username.trim());
    }

    public void requireAdmin() {
        if (!isAdmin(currentUsername())) {
            throw new AuthException(AuthApplicationError.AUTH_FORBIDDEN_NOT_APP_ADMIN);
        }
    }

    private static String currentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        String name = auth.getName();
        if (name == null || name.isBlank()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        return name;
    }

    private static Set<String> parseUsernames(String property) {
        if (property == null || property.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(property.split(","))
            .map(String::trim)
            .filter(username -> !username.isBlank())
            .collect(Collectors.toUnmodifiableSet());
    }
}
