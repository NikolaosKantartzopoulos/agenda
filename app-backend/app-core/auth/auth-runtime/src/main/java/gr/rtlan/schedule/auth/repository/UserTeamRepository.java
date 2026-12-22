
package gr.rtlan.schedule.auth.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.domain.UserTeam;
import gr.rtlan.schedule.auth.domain.UserTeamId;
import gr.rtlan.schedule.auth.dto.users.TeamMemberDto;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.common.enums.TeamRole;

public interface UserTeamRepository extends CrudRepository<UserTeam, /* UserTeamId */ Object> {
    @Query("""
            select new gr.rtlan.schedule.auth.dto.users.TeamMemberDto(
                u.username, u.displayName, u.email, u.timezone, u.fitnessActive, ut.role, ut.status, u.primaryColorHex, u.secondaryColorHex
            )
            from UserTeam ut
            join ut.user u
            where ut.team.teamId = :teamId
        """)
    List<TeamMemberDto> findMembersWithRole(@Param("teamId") UUID teamId);


    @Query("""
          select ut from UserTeam ut
          where ut.user.username = :username and ut.team.teamId = :teamId
        """)
    Optional<UserTeam> findByUsernameAndTeamId(String username, UUID teamId);

    // In UserTeamRepository
    @Query("""
        select new gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto(
          t.teamId, t.teamName, ut.role, ut.status
        )
        from UserTeam ut
          join ut.team t
        where ut.user.username = :username
        order by t.teamName
        """)
    List<TeamPublicInfoDto> findTeamsForUser(String username);
    /**
     * Active teams only, for the sidebar / context switcher.
     */
    @Query("""
            select new gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto(
                t.teamId, t.teamName, ut.role, ut.status
            )
            from UserTeam ut
            join ut.team t
            where ut.user.username = :username
              and ut.status = gr.rtlan.schedule.common.enums.MembershipStatus.ACTIVE
            order by t.teamName asc
        """)
    List<TeamPublicInfoDto> findActiveTeamsForUser(@Param("username") String username);

    /**
     * Invites pending for the user (status = INVITED).
     */
    @Query("""
            select new gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto(
                t.teamId, t.teamName, ut.role, ut.status
            )
            from UserTeam ut
            join ut.team t
            where ut.user.username = :username
              and ut.status = gr.rtlan.schedule.common.enums.MembershipStatus.INVITED
            order by ut.invitedAt desc
        """)
    List<TeamPublicInfoDto> findInvitedTeamsForUser(@Param("username") String username);

    /**
     * All memberships (ACTIVE/INVITED/DECLINED/REMOVED) if you need a full view.
     */
    @Query("""
            select new gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto(
                t.teamId, t.teamName, ut.role, ut.status
            )
            from UserTeam ut
            join ut.team t
            where ut.user.username = :username
            order by ut.status asc, t.teamName asc
        """)
    List<TeamPublicInfoDto> findAllTeamsForUser(@Param("username") String username);

    /**
     * Quick check: does user have ACTIVE membership in team?
     */
    @Query("""
            select (count(ut) > 0)
            from UserTeam ut
            where ut.user.username = :username
              and ut.team.teamId   = :teamId
              and ut.status        = gr.rtlan.schedule.common.enums.MembershipStatus.ACTIVE
        """)
    boolean userHasActiveMembership(@Param("username") String username, @Param("teamId") UUID teamId);

    /* Invitation lifecycle */

    /**
     * Accept invite → ACTIVE + responded_at=now() (provided by caller).
     */
    @Transactional
    @Modifying
    @Query("""
            update UserTeam ut
            set ut.status = gr.rtlan.schedule.common.enums.MembershipStatus.ACTIVE,
                ut.respondedAt = :now
            where ut.user.username = :username
              and ut.team.teamId   = :teamId
              and ut.status        = gr.rtlan.schedule.common.enums.MembershipStatus.INVITED
        """)
    int acceptInvite(@Param("username") String username,
                     @Param("teamId") UUID teamId,
                     @Param("now") Instant now);

    /**
     * Decline invite → DECLINED + responded_at=now().
     */
    @Transactional
    @Modifying
    @Query("""
            update UserTeam ut
            set ut.status = gr.rtlan.schedule.common.enums.MembershipStatus.DECLINED,
                ut.respondedAt = :now
            where ut.user.username = :username
              and ut.team.teamId   = :teamId
              and ut.status        = gr.rtlan.schedule.common.enums.MembershipStatus.INVITED
        """)
    int declineInvite(@Param("username") String username,
                      @Param("teamId") UUID teamId,
                      @Param("now") Instant now);

    /**
     * Remove member (admin action) → REMOVED + responded_at=now().
     */
    @Transactional
    @Modifying
    @Query("""
            update UserTeam ut
            set ut.status = gr.rtlan.schedule.common.enums.MembershipStatus.REMOVED,
                ut.respondedAt = :now
            where ut.user.username = :username
              and ut.team.teamId   = :teamId
              and ut.status        = gr.rtlan.schedule.common.enums.MembershipStatus.ACTIVE
        """)
    int removeActiveMember(@Param("username") String username,
                           @Param("teamId") UUID teamId,
                           @Param("now") Instant now);

    /**
     * Optional: change role while ACTIVE.
     */
    @Transactional
    @Modifying
    @Query("""
            update UserTeam ut
            set ut.role = :role
            where ut.user.username = :username
              and ut.team.teamId   = :teamId
              and ut.status        = gr.rtlan.schedule.common.enums.MembershipStatus.ACTIVE
        """)
    int updateRoleForActiveMember(@Param("username") String username,
                                  @Param("teamId") UUID teamId,
                                  @Param("role") TeamRole role);

    Optional<UserTeam> findById(UserTeamId id);

    @Modifying
    @Transactional
    @Query("delete from UserTeam ut where ut.team.teamId = :teamId")
    int deleteByTeamId(@Param("teamId") UUID teamId);

    @Query("""
            select ut.role
            from UserTeam ut
            where ut.user.username = :username and ut.team.teamId = :teamId and ut.status = 'ACTIVE'
        """)
    Optional<TeamRole> findActiveRole(@Param("username") String username, @Param("teamId") UUID teamId);


    @Query("""
        select new gr.rtlan.schedule.auth.dto.users.TeamMemberDto(
            u.username,
            u.displayName,
            u.email,
            u.timezone,
            u.fitnessActive,
            ut.role,
            ut.status,
            u.primaryColorHex,
            u.secondaryColorHex
        )
        from UserTeam ut
          join ut.user u
        where ut.team.teamId = :teamId
        order by u.displayName NULLS LAST, u.username
        """)
    List<TeamMemberDto> findMembersWithRoleAndStatus(@Param("teamId") UUID teamId);

    @Query("""
        select ut.role from UserTeam ut
        where ut.user.username = :username and ut.team.teamId = :teamId
        """)
    Optional<TeamRole> findUserRoleInTeam(@Param("username") String username, @Param("teamId") UUID teamId);
}
