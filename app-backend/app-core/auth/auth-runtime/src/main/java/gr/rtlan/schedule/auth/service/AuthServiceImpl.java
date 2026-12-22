package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.convert.ConversionService;
import org.springframework.dao.DataAccessException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final AgendaApplicationUserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final RefreshTokenService refreshTokenService;
    private final ConversionService conversionService;

    @Value("${app.demo.enabled:false}")
    private boolean demoEnabled;

    @Override
    public void signup(SignupRequestDto request) {
        if (demoEnabled) {
            throw new AuthException(AuthApplicationError.AUTH_SIGNUP_DISABLED);
        }

        final String username = request.username().trim();
        final String email = request.email() == null ? null : request.email().trim().toLowerCase();

        userRepository.findByUsername(username).ifPresent(existingUser -> {
            LOG.debug("signup: user exists username='{}'", username);
            throw new AuthException(AuthApplicationError.AUTH_USERNAME_EXISTS);
        });

        if (email != null && !email.isBlank()) {
            userRepository.findByEmail(email).ifPresent(existingUser -> {
                LOG.debug("signup: user exists email='{}'", email);
                throw new AuthException(AuthApplicationError.AUTH_EMAIL_EXISTS);
            });
        }

        try {
            AgendaApplicationUser newUser = conversionService.convert(request, AgendaApplicationUser.class);
            userRepository.save(newUser);
            LOG.info("signup: created user username='{}'", username);
        } catch (DataAccessException dae) {
            LOG.error("signup: persistence error for username='{}'", username, dae);
            throw new AuthException(AuthApplicationError.AUTH_SIGNUP_PERSIST_ERROR, dae);
        }
    }

    @Override
    public JwtTokenPair login(LoginRequestDto request) {
        long t0 = System.currentTimeMillis();
        try {
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password())
            );
            String username = auth.getName();

            String access = jwtTokenService.generateAccessToken(username);
            var created = refreshTokenService.create(username, null);

            long ms = System.currentTimeMillis() - t0;
            LOG.info("login: success username='{}' in {}ms", username, ms);

            return new JwtTokenPair(access, created.rawToken());
        } catch (BadCredentialsException bce) {
            long ms = System.currentTimeMillis() - t0;
            LOG.warn("login: bad credentials username='{}' in {}ms", request.username(), ms);
            throw new AuthException(AuthApplicationError.AUTH_BAD_CREDENTIALS);
        } catch (AuthException ex) {
            LOG.warn("login: lower-level error username='{}' code='{}'", request.username(), ex.getError().code());
            throw ex;
        } catch (DataAccessException dae) {
            LOG.error("login: persistence error for username='{}'", request.username(), dae);
            throw new AuthException(AuthApplicationError.AUTH_LOGIN_PERSIST_ERROR, dae);
        } catch (Exception ex) {
            LOG.error("login: unexpected error for username='{}'", request.username(), ex);
            throw new AuthException(AuthApplicationError.AUTH_LOGIN_UNEXPECTED, ex);
        }
    }

    @Override
    public JwtTokenPair refreshJwtTokens(String presentedRefresh) {
        if (isBlank(presentedRefresh)) {
            LOG.debug("refresh: missing refresh token");
            throw new AuthException(AuthApplicationError.REFRESH_MISSING);
        }
        try {
            var rotated = refreshTokenService.rotate(presentedRefresh);
            String user = jwtTokenService.extractUsername(rotated.rawToken());
            String access = jwtTokenService.generateAccessToken(user);
            LOG.debug("refresh: success for sub='{}'", user);
            return new JwtTokenPair(access, rotated.rawToken());
        } catch (AuthException ex) {
            LOG.warn("refresh: {}", ex.getError().code());
            throw ex;
        } catch (DataAccessException dae) {
            LOG.error("refresh: persistence error", dae);
            throw new AuthException(AuthApplicationError.AUTH_REFRESH_PERSIST_ERROR, dae);
        } catch (Exception ex) {
            LOG.error("refresh: unexpected error", ex);
            throw new AuthException(AuthApplicationError.AUTH_REFRESH_UNEXPECTED, ex);
        }
    }

    @Override
    public void logout(String presentedRefresh) {
        try {
            refreshTokenService.revokeByPresented(presentedRefresh);
            LOG.debug("logout: best-effort revoke done");
        } catch (Exception ex) {
            LOG.debug("logout: best-effort revoke failed ({})", ex.getMessage());
        }
    }

    @Override
    public void logoutAll(String username) {
        if (isBlank(username)) return;
        try {
            refreshTokenService.revokeAllForUser(username);
            LOG.info("logoutAll: revoked all for username='{}'", username);
        } catch (DataAccessException dae) {
            LOG.error("logoutAll: persistence error for username='{}'", username, dae);
            throw new AuthException(AuthApplicationError.AUTH_LOGOUT_ALL_PERSIST_ERROR, dae);
        }
    }

    public int purgeExpired() {
        try {
            int purgedCount = refreshTokenService.purgeExpired();
            LOG.info("purgeExpired: removed {} tokens", purgedCount);
            return purgedCount;
        } catch (DataAccessException dae) {
            LOG.error("purgeExpired: persistence error", dae);
            throw new AuthException(AuthApplicationError.AUTH_PURGE_PERSIST_ERROR, dae);
        }
    }

    private static boolean isBlank(String value) { return value == null || value.isBlank(); }
}
