package gr.rtlan.schedule.auth.api;

import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;

public interface AuthApi {
    JwtTokenPair login(LoginRequestDto request);
    void signup(SignupRequestDto request);
    JwtTokenPair refreshJwtTokens(String refreshToken);

    void logout(String refreshToken);
    void logoutAll(String username);
}
