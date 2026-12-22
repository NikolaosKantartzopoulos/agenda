package gr.rtlan.schedule.auth.api;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;
import gr.rtlan.schedule.auth.service.AuthService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AuthApiImpl implements AuthApi {

    private final AuthService authService;

    @Override
    public JwtTokenPair login(LoginRequestDto request) {
        return authService.login(request);
    }

    @Override
    public void signup(SignupRequestDto request) {
        authService.signup(request);
    }

    @Override
    public JwtTokenPair refreshJwtTokens(String refreshToken) {
        return authService.refreshJwtTokens(refreshToken);
    }

    @Override
    public void logout(String refreshToken) {
        authService.logout(refreshToken);
    }

    @Override
    public void logoutAll(String username) {
        authService.logoutAll(username);
    }
}
