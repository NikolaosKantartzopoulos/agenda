package gr.rtlan.schedule.auth.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.SignupRequestDto;

@Mapper
public abstract class AgendaApplicationUserConverter implements Converter<SignupRequestDto, AgendaApplicationUser> {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "lastLoginAt", ignore = true)
    @Mapping(target = "passwordUpdatedAt", ignore = true)
    @Mapping(target = "currentlyActiveTeam", ignore = true)
    @Mapping(target = "dailyEventsEmailEnabled", ignore = true)
    @Mapping(target = "dailyEventsEmailHour", ignore = true)
    @Mapping(target = "dailyEventsEmailLastSentDate", ignore = true)
    @Mapping(target = "newEventEmailEnabled", ignore = true)
    @Mapping(target = "scheduleChangeEmailEnabled", ignore = true)
    @Mapping(target = "weeklyAgendaEmailEnabled", ignore = true)
    @Mapping(target = "tomorrowUpdatesEmailEnabled", ignore = true)
    @Mapping(target = "weeklyAgendaEmailLastSentDate", ignore = true)
    @Mapping(target = "tomorrowUpdatesEmailLastSentDate", ignore = true)
    @Mapping(target = "fitnessActive", constant = "false")
    @Mapping(target = "primaryColorHex", constant = "#1976d2")
    @Mapping(target = "secondaryColorHex", constant = "#ffffff")
    public abstract AgendaApplicationUser convert(@Nullable SignupRequestDto source);

    @AfterMapping
    protected void afterSignup(SignupRequestDto source, @MappingTarget AgendaApplicationUser target) {
        target.setUsername(source.username().trim());
        target.setPassword(passwordEncoder.encode(source.password()));
        target.setDisplayName(source.displayName() == null ? null : source.displayName().trim());
        target.setEmail(source.email() == null ? null : source.email().trim().toLowerCase());
        target.setTimezone(source.timezone() == null || source.timezone().isBlank()
            ? "UTC"
            : source.timezone().trim());
    }
}
