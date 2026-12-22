package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.converter.context.CreateTeamContext;
import gr.rtlan.schedule.auth.converter.context.InviteUserContext;
import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.domain.UserTeam;
import gr.rtlan.schedule.auth.domain.UserTeamId;
import gr.rtlan.schedule.auth.dto.teams.CreateTeamResponse;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.auth.validator.ActiveMemberUpdateValidator;
import gr.rtlan.schedule.auth.validator.ActiveTeamMembershipContext;
import gr.rtlan.schedule.auth.validator.ActiveTeamMembershipValidator;
import gr.rtlan.schedule.auth.validator.InviteMembershipStateValidator;
import gr.rtlan.schedule.auth.validator.MembershipTeamValidator;
import gr.rtlan.schedule.auth.validator.MembershipUserValidator;
import gr.rtlan.schedule.auth.validator.PendingInviteUpdateValidator;
import gr.rtlan.schedule.auth.validator.TeamActiveAdminRoleValidator;
import gr.rtlan.schedule.auth.validator.TeamAdminRoleContext;
import gr.rtlan.schedule.auth.validator.TeamAdminRoleValidator;
import gr.rtlan.schedule.auth.support.TeamDataIntegrityMapper;
import gr.rtlan.schedule.auth.validator.UniqueTeamNameContext;
import gr.rtlan.schedule.auth.validator.UniqueTeamNameValidator;
import gr.rtlan.schedule.common.enums.MembershipStatus;
import gr.rtlan.schedule.common.enums.TeamRole;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeamMembershipServiceImpl implements TeamMembershipService {

    private final AgendaApplicationUserRepository userRepo;
    private final AgendaApplicationTeamRepository teamRepo;
    private final UserTeamRepository userTeamRepo;
    private final ConversionService conversionService;
    private final MembershipUserValidator membershipUserValidator;
    private final MembershipTeamValidator membershipTeamValidator;
    private final TeamActiveAdminRoleValidator teamActiveAdminRoleValidator;
    private final TeamAdminRoleValidator teamAdminRoleValidator;
    private final UniqueTeamNameValidator uniqueTeamNameValidator;
    private final InviteMembershipStateValidator inviteMembershipStateValidator;
    private final PendingInviteUpdateValidator pendingInviteUpdateValidator;
    private final ActiveMemberUpdateValidator activeMemberUpdateValidator;
    private final ActiveTeamMembershipValidator activeTeamMembershipValidator;

    @Transactional
    public void renameTeam(String requester, UUID teamId, String newName) {
        teamActiveAdminRoleValidator.validate(new TeamAdminRoleContext(requester, teamId));

        String name = newName.trim();
        AgendaApplicationTeam team = teamRepo.findByTeamIdForUpdate(teamId)
            .orElseThrow(() -> TeamException.of(TeamErrorCode.TEAM_NOT_FOUND));
        uniqueTeamNameValidator.validate(new UniqueTeamNameContext(name, teamId));

        team.setTeamName(name);
        teamRepo.save(team);
    }

    @Transactional
    public CreateTeamResponse createTeam(String creatorUsername, String teamName) {
        String name = teamName.trim();
        AgendaApplicationUser creator = userRepo.findByUsername(creatorUsername)
            .orElseThrow(() -> TeamException.of(TeamErrorCode.MEMBERSHIP_TARGET_NOT_FOUND));

        uniqueTeamNameValidator.validate(new UniqueTeamNameContext(name, null));

        AgendaApplicationTeam team = conversionService.convert(name, AgendaApplicationTeam.class);
        try {
            team = teamRepo.save(team);
        } catch (DataIntegrityViolationException ex) {
            LOG.warn("createTeam: conflict creating team name={}", name, ex);
            throw TeamDataIntegrityMapper.map(ex)
                .map(TeamException::of)
                .orElseGet(() -> TeamException.of(TeamErrorCode.TEAM_ALREADY_EXISTS));
        }

        UserTeam link = conversionService.convert(new CreateTeamContext(creator, team), UserTeam.class);
        userTeamRepo.save(link);

        creator.setCurrentlyActiveTeam(team);
        userRepo.save(creator);

        LOG.info("createTeam: teamId={} name='{}' by={}", team.getTeamId(), name, creatorUsername);
        return new CreateTeamResponse(team.getTeamId(), team.getTeamName());
    }

    @Transactional
    public void deleteTeam(String requester, UUID teamId) {
        membershipTeamValidator.validate(teamId);
        teamActiveAdminRoleValidator.validate(new TeamAdminRoleContext(requester, teamId));

        userRepo.clearActiveTeamForTeam(teamId);
        userTeamRepo.deleteByTeamId(teamId);
        teamRepo.deleteById(teamId);

        LOG.info("deleteTeam: teamId={} deleted by={}", teamId, requester);
    }

    @Transactional(readOnly = true)
    public List<TeamPublicInfoDto> listActiveTeams(String username) {
        membershipUserValidator.validate(username);
        return userTeamRepo.findActiveTeamsForUser(username);
    }

    @Transactional(readOnly = true)
    public List<TeamPublicInfoDto> listInvites(String username) {
        membershipUserValidator.validate(username);
        return userTeamRepo.findInvitedTeamsForUser(username);
    }

    @Transactional(readOnly = true)
    public List<TeamPublicInfoDto> listAllTeams(String username) {
        membershipUserValidator.validate(username);
        return userTeamRepo.findAllTeamsForUser(username);
    }

    @Transactional
    public void inviteUser(String inviterUsername,
                           String targetUsername,
                           UUID teamId,
                           TeamRole role,
                           String inviteNote) {
        if (role == null) {
            role = TeamRole.TEAM_ROLE_USER;
        }

        AgendaApplicationUser inviter = membershipUserValidator.requireUser(inviterUsername);
        AgendaApplicationUser target = membershipUserValidator.requireUser(targetUsername);
        AgendaApplicationTeam team = membershipTeamValidator.requireTeam(teamId);

        teamAdminRoleValidator.validate(new TeamAdminRoleContext(inviter.getUsername(), teamId));

        Instant now = Instant.now();
        UserTeamId id = new UserTeamId(target.getUsername(), team.getTeamId());
        Optional<UserTeam> existing = userTeamRepo.findById(id);

        if (existing.isPresent()) {
            UserTeam ut = existing.get();
            inviteMembershipStateValidator.validate(ut);

            ut.setStatus(MembershipStatus.INVITED);
            ut.setInvitedBy(inviter);
            ut.setInvitedAt(now);
            ut.setRespondedAt(null);
            ut.setInviteNote(trimToNull(inviteNote));
            ut.setRole(role);
            userTeamRepo.save(ut);
            LOG.info("inviteUser: re-invited username={} teamId={} by={}", targetUsername, teamId, inviterUsername);
            return;
        }

        UserTeam ut = conversionService.convert(
            new InviteUserContext(inviter, target, team, role, now, trimToNull(inviteNote)), UserTeam.class);
        userTeamRepo.save(ut);

        LOG.info("inviteUser: invited username={} teamId={} role={} by={}", targetUsername, teamId, role, inviterUsername);
    }

    @Transactional
    public void acceptInvite(String username, UUID teamId) {
        membershipUserValidator.validate(username);
        membershipTeamValidator.validate(teamId);

        int updated;
        try {
            updated = userTeamRepo.acceptInvite(username, teamId, Instant.now());
        } catch (DataIntegrityViolationException ex) {
            LOG.warn("acceptInvite: constraint violation username={} teamId={}", username, teamId, ex);
            throw TeamException.of(TeamErrorCode.INVITE_NOT_PENDING);
        }

        pendingInviteUpdateValidator.validate(updated);

        LOG.info("acceptInvite: username={} teamId={} accepted", username, teamId);
    }

    @Transactional
    public void declineInvite(String username, UUID teamId) {
        membershipUserValidator.validate(username);
        membershipTeamValidator.validate(teamId);

        int updated = userTeamRepo.declineInvite(username, teamId, Instant.now());
        pendingInviteUpdateValidator.validate(updated);

        LOG.info("declineInvite: username={} teamId={} declined", username, teamId);
    }

    @Transactional
    public void removeActiveMember(String adminUsername, String targetUsername, UUID teamId) {
        teamAdminRoleValidator.validate(new TeamAdminRoleContext(adminUsername, teamId));
        membershipUserValidator.requireUser(targetUsername);
        membershipTeamValidator.requireTeam(teamId);

        int updated = userTeamRepo.removeActiveMember(targetUsername, teamId, Instant.now());
        activeMemberUpdateValidator.validate(updated);

        LOG.info("removeActiveMember: admin={} removed target={} teamId={}", adminUsername, targetUsername, teamId);
    }

    @Transactional
    public void updateRoleForActiveMember(String adminUsername,
                                          String targetUsername,
                                          UUID teamId,
                                          TeamRole newRole) {
        teamAdminRoleValidator.validate(new TeamAdminRoleContext(adminUsername, teamId));
        membershipUserValidator.requireUser(targetUsername);
        membershipTeamValidator.requireTeam(teamId);

        int updated = userTeamRepo.updateRoleForActiveMember(targetUsername, teamId, newRole);
        activeMemberUpdateValidator.validate(updated);

        LOG.info("updateRole: admin={} target={} teamId={} role={}", adminUsername, targetUsername, teamId, newRole);
    }

    @Transactional
    public void setActiveTeam(String username, UUID teamId) {
        AgendaApplicationUser user = membershipUserValidator.requireUser(username);
        AgendaApplicationTeam team = membershipTeamValidator.requireTeam(teamId);

        activeTeamMembershipValidator.validate(new ActiveTeamMembershipContext(username, teamId));

        user.setCurrentlyActiveTeam(team);
        userRepo.save(user);

        LOG.info("setActiveTeam: username={} teamId={}", username, teamId);
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
