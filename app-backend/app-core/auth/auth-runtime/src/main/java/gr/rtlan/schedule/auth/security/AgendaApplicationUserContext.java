package gr.rtlan.schedule.auth.security;

import java.time.ZoneId;
import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;

@RequiredArgsConstructor
@Getter
public class AgendaApplicationUserContext implements UserDetails {

    private static final ZoneId FALLBACK_ZONE = ZoneId.of("UTC");

    private final AgendaApplicationUser agendaApplicationUser;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of();
    }

    @Override
    public String getPassword() {
        return agendaApplicationUser.getPassword();
    }

    @Override
    public String getUsername() {
        return agendaApplicationUser.getUsername();
    }

    /** Parsed from the user row loaded at authentication time. */
    public ZoneId getZoneId() {
        return resolveZoneId(agendaApplicationUser.getTimezone());
    }

    public static ZoneId resolveZoneId(String timezone) {
        if (timezone == null || timezone.isBlank()) {
            return FALLBACK_ZONE;
        }
        try {
            return ZoneId.of(timezone.trim());
        } catch (Exception ignored) {
            return FALLBACK_ZONE;
        }
    }

    @Override
    public boolean isAccountNonExpired() {
        return UserDetails.super.isAccountNonExpired();
    }

    @Override
    public boolean isAccountNonLocked() {
        return UserDetails.super.isAccountNonLocked();
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return UserDetails.super.isCredentialsNonExpired();
    }

    @Override
    public boolean isEnabled() {
        return UserDetails.super.isEnabled();
    }
}
