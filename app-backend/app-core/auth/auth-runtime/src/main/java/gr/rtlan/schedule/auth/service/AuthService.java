package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.dto.JwtTokenPair;
import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;

public interface AuthService {
    JwtTokenPair login(LoginRequestDto request);
    void signup(SignupRequestDto request);
    JwtTokenPair refreshJwtTokens(String refreshToken);
    void logout(String refreshToken);
    void logoutAll(String username);
}
