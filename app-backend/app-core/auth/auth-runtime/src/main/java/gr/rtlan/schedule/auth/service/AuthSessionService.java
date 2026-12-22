package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthSessionService {

    void login(LoginRequestDto request, HttpServletResponse response);

    void signup(SignupRequestDto request);

    void logout(HttpServletRequest request, HttpServletResponse response);

    void refresh(HttpServletRequest request, HttpServletResponse response);
}
