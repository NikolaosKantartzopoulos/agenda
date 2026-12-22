package gr.rtlan.schedule.auth.api;

import jakarta.validation.Valid;
import gr.rtlan.schedule.auth.dto.users.EmailNotificationPreferences;
import gr.rtlan.schedule.auth.service.EmailNotificationPreferencesService;
import gr.rtlan.schedule.auth.dto.users.DailyEventsEmailPreferences;
import gr.rtlan.schedule.auth.service.DailyEventsEmailPreferencesService;

import org.springframework.validation.annotation.Validated;

import gr.rtlan.schedule.auth.web.CurrentUsername;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.dto.users.MeContextDto;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;
import gr.rtlan.schedule.common.openapi.StandardBadRequestResponse;
import gr.rtlan.schedule.common.openapi.StandardSecuredResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Validated
@Tag(name = "auth-me-api", description = "Current user Rest API")
public class MeRestApi {

    private final MeApi meApi;
    private final EmailNotificationPreferencesService emailPreferences;
    private final DailyEventsEmailPreferencesService dailyEmailPreferences;

    @GetMapping("/api/v1/auth/me/email-notifications")
    @StandardSecuredResponses
    public EmailNotificationPreferences emailNotifications(@CurrentUsername String username) {
        return emailPreferences.get(username);
    }

    @PatchMapping("/api/v1/auth/me/email-notifications")
    @StandardSecuredResponses
    @StandardBadRequestResponse
    public EmailNotificationPreferences updateEmailNotifications(
        @CurrentUsername String username,
        @Valid @RequestBody EmailNotificationPreferences body
    ) {
        return emailPreferences.update(username, body);
    }

    @GetMapping("/api/v1/auth/me/daily-events-email")
    @StandardSecuredResponses
    public DailyEventsEmailPreferences dailyEventsEmail(
        @CurrentUsername String username
    ) {
        return dailyEmailPreferences.get(username);
    }

    @PatchMapping("/api/v1/auth/me/daily-events-email")
    @StandardSecuredResponses
    @StandardBadRequestResponse
    public DailyEventsEmailPreferences updateDailyEventsEmail(
        @CurrentUsername String username,
        @Valid @RequestBody DailyEventsEmailPreferences body
    ) {
        return dailyEmailPreferences.update(username, body);
    }


    @GetMapping("/api/v1/auth/me/context")
    @StandardSecuredResponses
    @Operation(summary = "Get current user context", description = "Get current user context")
    public MeContextDto myContext(@CurrentUsername String username) {
        return meApi.loadContext(username);
    }

    @PatchMapping("/api/v1/auth/me")
    @StandardSecuredResponses
    @StandardBadRequestResponse
    @Operation(summary = "Update current user public info", description = "Update current user public info")
    public UserPublicInfoDto updateMyPublicInfo(
        @CurrentUsername String username,
        @Valid @RequestBody UserPublicInfoDto body
    ) {
        return meApi.updatePublicInfo(username, body);
    }
}
