package gr.rtlan.schedule.auth.config;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseCookie;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@RequiredArgsConstructor
public class AuthCookieFactory {
    private static final List<String> LEGACY_PORTFOLIO_NAMES = List.of(
        "portfolio_access_token",
        "portfolio_refresh_token"
    );

    private final AuthCookieProperties props;

    public ResponseCookie access(String value) {
        return base(props.getAccessTokenName(), value, props.getAccessTtl());
    }

    public ResponseCookie refresh(String value) {
        return base(props.getRefreshTokenName(), value, props.getRefreshTtl());
    }

    /**
     * Domain-scoped and host-only Max-Age=0 cookies for every auth name we have ever set.
     * Browsers treat {@code Domain=schedule.example.com} and host-only cookies as distinct, so a
     * leftover host-only {@code refresh_token} survives a domain-only clear and is replayed later.
     */
    public List<ResponseCookie> allEvictionCookies() {
        List<String> names = new ArrayList<>();
        names.add(props.getAccessTokenName());
        names.add(props.getRefreshTokenName());
        names.addAll(LEGACY_PORTFOLIO_NAMES);
        List<ResponseCookie> cookies = new ArrayList<>();
        for (String name : names) {
            cookies.addAll(clearVariants(name));
        }
        return cookies;
    }

    List<ResponseCookie> clearVariants(String name) {
        List<ResponseCookie> cookies = new ArrayList<>();
        cookies.add(clear(name, props.getDomain()));
        if (props.getDomain() != null) {
            cookies.add(clear(name, null));
        }
        return cookies;
    }

    public ResponseCookie clear(String name) {
        return clear(name, props.getDomain());
    }

    private ResponseCookie clear(String name, String domain) {
        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from(name, "")
            .httpOnly(true)
            .secure(props.isSecure())
            .sameSite(props.getSameSite())
            .path(props.getPath())
            .maxAge(Duration.ZERO);
        if (domain != null) {
            cookieBuilder.domain(domain);
        }
        return cookieBuilder.build();
    }

    private ResponseCookie base(String name, String value, Duration ttl) {
        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from(name, value)
            .httpOnly(true)
            .secure(props.isSecure())
            .sameSite(props.getSameSite())
            .path(props.getPath())
            .maxAge(ttl);
        if (props.getDomain() != null) {
            cookieBuilder.domain(props.getDomain());
        }
        return cookieBuilder.build();
    }
}
