package gr.rtlan.schedule.auth.service;

import org.springframework.stereotype.Service;

import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.api.AuthApi;
import gr.rtlan.schedule.auth.config.AuthCookieResolver;
import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthSessionServiceImpl implements AuthSessionService {

    private final AuthApi authApi;
    private final AuthCookieResolver authCookieResolver;
    private final AuthCookieResponseWriter authCookieResponseWriter;

    @Override
    public void login(LoginRequestDto request, HttpServletResponse response) {
        JwtTokenPair pair = authApi.login(request);
        authCookieResponseWriter.writeTokens(response, pair);
        // LOG.debug("login: session cookies written for username='{}'", request.username());
    }

    @Override
    public void signup(SignupRequestDto request) {
        authApi.signup(request);
    }

    @Override
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = authCookieResolver.resolveRefreshToken(request);
        if (refreshToken != null && !refreshToken.isBlank()) {
            authApi.logout(refreshToken);
        }
        authCookieResponseWriter.clearAll(response);
        // LOG.debug("logout: cookies cleared");
    }

    @Override
    public void refresh(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = authCookieResolver.resolveRefreshToken(request);
        if (refreshToken == null || refreshToken.isBlank()) {
            // LOG.warn("refresh: no usable refresh cookie");
            authCookieResponseWriter.clearAll(response);
            throw new AuthException(AuthApplicationError.REFRESH_MISSING);
        }
        // if (cookieCount(request, "refresh_token") > 1) {
        //     LOG.warn("refresh: duplicate refresh_token cookies — resolver picked newest iat");
        // }

        try {
            JwtTokenPair pair = authApi.refreshJwtTokens(refreshToken);
            authCookieResponseWriter.writeTokens(response, pair);
            // LOG.debug("refresh: rotated and cookies written");
        } catch (RuntimeException ex) {
            // LOG.warn("refresh: rotation failed, clearing cookies ({})",
            //     ex instanceof AuthException authEx ? authEx.getError().code() : ex.getClass().getSimpleName());
            authCookieResponseWriter.clearAll(response);
            throw ex;
        }
    }
}
