package gr.rtlan.schedule.auth.service;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import gr.rtlan.schedule.auth.config.AuthCookieFactory;
import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

import java.util.List;

/** Writes auth session cookies on {@link HttpServletResponse}. */
@Component
@RequiredArgsConstructor
public class AuthCookieResponseWriter {

    private final AuthCookieFactory cookies;

    public void clearAll(HttpServletResponse response) {
        List<ResponseCookie> evictions = cookies.allEvictionCookies();
        for (ResponseCookie cookie : evictions) {
            response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        }
        // LOG.debug("clearAll: emitted {} Set-Cookie evictions", evictions.size());
    }

    public void writeTokens(HttpServletResponse response, JwtTokenPair pair) {
        clearAll(response);
        response.addHeader(HttpHeaders.SET_COOKIE, cookies.access(pair.accessToken()).toString());
        response.addHeader(HttpHeaders.SET_COOKIE, cookies.refresh(pair.refreshToken()).toString());
        // LOG.debug("writeTokens: access+refresh cookies set after eviction clears");
    }
}
