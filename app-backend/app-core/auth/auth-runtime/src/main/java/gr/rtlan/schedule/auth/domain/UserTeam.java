package gr.rtlan.schedule.auth.domain;

import gr.rtlan.schedule.common.enums.MembershipStatus;
import gr.rtlan.schedule.common.enums.TeamRole;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "agenda_user_teams", schema = "public")
public class UserTeam {

    @EmbeddedId
    private UserTeamId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("username")
    @JoinColumn(name = "username", referencedColumnName = "username", nullable = false)
    private AgendaApplicationUser user;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("teamId")
    @JoinColumn(name = "team_id", referencedColumnName = "team_id", nullable = false)
    private AgendaApplicationTeam team;

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    private TeamRole role = TeamRole.TEAM_ROLE_USER;

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    private MembershipStatus status = MembershipStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invited_by", referencedColumnName = "username")
    private AgendaApplicationUser invitedBy;

    @Column(name = "invited_at")
    private Instant invitedAt;

    @Column(name = "responded_at")
    private Instant respondedAt;

    @Column(name = "invite_note", length = 200)
    private String inviteNote;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    // Getters and setters
    public UserTeamId getId() {
        return id;
    }

    public void setId(UserTeamId id) {
        this.id = id;
    }

    public AgendaApplicationUser getUser() {
        return user;
    }

    public void setUser(AgendaApplicationUser user) {
        this.user = user;
    }

    public AgendaApplicationTeam getTeam() {
        return team;
    }

    public void setTeam(AgendaApplicationTeam team) {
        this.team = team;
    }

    public TeamRole getRole() {
        return role;
    }

    public void setRole(TeamRole role) {
        this.role = role;
    }

    public MembershipStatus getStatus() {
        return status;
    }

    public void setStatus(MembershipStatus status) {
        this.status = status;
    }

    public AgendaApplicationUser getInvitedBy() {
        return invitedBy;
    }

    public void setInvitedBy(AgendaApplicationUser invitedBy) {
        this.invitedBy = invitedBy;
    }

    public Instant getInvitedAt() {
        return invitedAt;
    }

    public void setInvitedAt(Instant invitedAt) {
        this.invitedAt = invitedAt;
    }

    public Instant getRespondedAt() {
        return respondedAt;
    }

    public void setRespondedAt(Instant respondedAt) {
        this.respondedAt = respondedAt;
    }

    public String getInviteNote() {
        return inviteNote;
    }

    public void setInviteNote(String inviteNote) {
        this.inviteNote = inviteNote;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
