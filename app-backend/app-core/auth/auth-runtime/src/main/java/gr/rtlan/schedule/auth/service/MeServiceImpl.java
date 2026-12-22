package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.converter.context.CurrentTeamContext;
import gr.rtlan.schedule.auth.converter.context.CurrentUserContext;
import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.users.CurrentTeamDto;
import gr.rtlan.schedule.auth.dto.users.CurrentUserDto;
import gr.rtlan.schedule.auth.dto.users.MeContextDto;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.auth.security.AuthenticatedUserLookupService;

import java.time.ZoneId;
import java.util.List;

import gr.rtlan.schedule.common.enums.TeamRole;
import lombok.RequiredArgsConstructor;

import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MeServiceImpl implements MeService {

    private final AuthenticatedUserLookupService authenticatedUserLookup;
    private final AgendaApplicationUserRepository userRepo;
    private final UserTeamRepository userTeamRepo;
    private final ConversionService conversionService;

    @Override
    @Transactional(readOnly = true)
    public MeContextDto loadContext(String username) {
        AgendaApplicationUser user = authenticatedUserLookup.requireByUsername(username);

        List<TeamPublicInfoDto> teams = userTeamRepo.findTeamsForUser(user.getUsername());
        CurrentUserDto currentUser = conversionService.convert(new CurrentUserContext(user, teams), CurrentUserDto.class);

        AgendaApplicationTeam team = user.getCurrentlyActiveTeam();
        if (team == null) {
            return new MeContextDto(currentUser, null);
        }

        var members = userTeamRepo.findMembersWithRoleAndStatus(team.getTeamId());
        var currentRole = userTeamRepo
            .findUserRoleInTeam(user.getUsername(), team.getTeamId())
            .orElse(TeamRole.TEAM_ROLE_USER);

        CurrentTeamDto currentTeam = conversionService.convert(
            new CurrentTeamContext(team, currentRole, members), CurrentTeamDto.class);

        return new MeContextDto(currentUser, currentTeam);
    }

    @Override
    @Transactional
    public UserPublicInfoDto updatePublicInfo(String username, UserPublicInfoDto body) {
        AgendaApplicationUser user = authenticatedUserLookup.requireByUsername(username);

        if (body.timezone() != null && !body.timezone().isBlank()) {
            ZoneId tz = ZoneId.of(body.timezone().trim());
            user.setTimezone(tz.getId());
        }

        if (body.displayName() != null) {
            user.setDisplayName(body.displayName().trim());
        }

        if (body.fitnessActive() != null) {
            user.setFitnessActive(body.fitnessActive());
        }

        if (body.primaryColorHex() != null) {
            user.setPrimaryColorHex(body.primaryColorHex());
        }
        if (body.secondaryColorHex() != null) {
            user.setSecondaryColorHex(body.secondaryColorHex());
        }

        userRepo.save(user);

        return conversionService.convert(user, UserPublicInfoDto.class);
    }
}
