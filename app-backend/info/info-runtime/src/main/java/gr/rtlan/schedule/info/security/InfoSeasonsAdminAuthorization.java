package gr.rtlan.schedule.info.security;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import gr.rtlan.schedule.info.api.errors.InfoErrorCode;
import gr.rtlan.schedule.info.api.errors.InfoException;

/**
 * Gates mutations on global seasonal produce data to configured app admin usernames.
 */
@Component
public class InfoSeasonsAdminAuthorization {

    private final Set<String> adminUsernames;

    public InfoSeasonsAdminAuthorization(
        @Value("${app.info.seasons.admin-usernames:}") String adminUsernamesProperty
    ) {
        this.adminUsernames = parseUsernames(adminUsernamesProperty);
    }

    public boolean isAdmin(String username) {
        return username != null
            && !username.isBlank()
            && adminUsernames.contains(username.trim());
    }

    public void requireAdmin() {
        if (!isAdmin(currentUsername())) {
            throw InfoException.of(InfoErrorCode.INFO_FORBIDDEN_NOT_ADMIN);
        }
    }

    private static String currentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw InfoException.of(InfoErrorCode.INFO_BAD_REQUEST, "Authentication required");
        }
        String name = auth.getName();
        if (name == null || name.isBlank()) {
            throw InfoException.of(InfoErrorCode.INFO_BAD_REQUEST, "Authentication required");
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
