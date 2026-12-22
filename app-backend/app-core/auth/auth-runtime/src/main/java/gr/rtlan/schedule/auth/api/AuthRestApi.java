package gr.rtlan.schedule.auth.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.dto.LoginRequestDto;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;
import gr.rtlan.schedule.auth.service.AuthSessionService;
import gr.rtlan.schedule.common.openapi.StandardBadRequestResponse;
import gr.rtlan.schedule.common.openapi.StandardConflictResponse;
import gr.rtlan.schedule.common.openapi.StandardNoContentResponse;
import gr.rtlan.schedule.common.openapi.StandardUnauthorizedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "auth-session-api", description = "Auth session Rest API")
public class AuthRestApi {

    private final AuthSessionService authSessionService;

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    @StandardBadRequestResponse
    @StandardUnauthorizedResponse
    @Operation(summary = "Log in and set auth cookies", description = "Log in and set auth cookies")
    public void login(@Valid @RequestBody LoginRequestDto request, HttpServletResponse response) {
        authSessionService.login(request, response);
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardBadRequestResponse
    @StandardConflictResponse
    @StandardNoContentResponse("Sign up accepted")
    @Operation(summary = "Sign up a new user", description = "Create an account for the local Agenda instance")
    public void signup(@Valid @RequestBody SignupRequestDto request) {
        authSessionService.signup(request);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardNoContentResponse("Logged out; auth cookies cleared")
    @Operation(summary = "Log out and clear auth cookies", description = "Log out and clear auth cookies")
    public void logout(HttpServletRequest req, HttpServletResponse response) {
        authSessionService.logout(req, response);
    }

    @PostMapping("/refresh")
    @ResponseStatus(HttpStatus.OK)
    @StandardUnauthorizedResponse
    @Operation(summary = "Refresh auth tokens using refresh cookie", description = "Refresh auth tokens using refresh cookie")
    public void refresh(HttpServletRequest req, HttpServletResponse response) {
        authSessionService.refresh(req, response);
    }
}
