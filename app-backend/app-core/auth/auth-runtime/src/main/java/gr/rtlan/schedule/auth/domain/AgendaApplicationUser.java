package gr.rtlan.schedule.auth.domain;

import java.time.Instant;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.NamedAttributeNode;
import jakarta.persistence.NamedEntityGraph;
import jakarta.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "agenda_application_users", schema = "public")
@NamedEntityGraph(
    name = AgendaApplicationUser.GRAPH_WITH_ACTIVE_TEAM,
    attributeNodes = @NamedAttributeNode("currentlyActiveTeam")
)
@Data
@NoArgsConstructor
public class AgendaApplicationUser {

    public static final String GRAPH_WITH_ACTIVE_TEAM = "AgendaApplicationUser.withActiveTeam";

    @Id
    @Column(length = 32, nullable = false)
    private String username;

    @Column(name = "display_name", length = 64)
    private String displayName;

    @Column(length = 100, nullable = false)
    private String password;

    @Column(length = 64)
    private String email;

    @Column(length = 64)
    private String timezone = "UTC";

    @Column(name = "created_at", nullable = false, updatable = false)
    @CreationTimestamp
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    @UpdateTimestamp
    private Instant updatedAt;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @Column(name = "password_updated_at")
    private Instant passwordUpdatedAt;

    @Column(name = "primary_color_hex", length = 7)
    private String primaryColorHex;

    @Column(name = "secondary_color_hex", length = 7)
    private String secondaryColorHex;

    @Column
    private boolean fitnessActive = false;

    @Column(name = "daily_events_email_enabled", nullable = false)
    private boolean dailyEventsEmailEnabled = false;

    @Column(name = "daily_events_email_hour", nullable = false)
    private int dailyEventsEmailHour = 8;

    @Column(name = "daily_events_email_last_sent_date")
    private LocalDate dailyEventsEmailLastSentDate;

    @Column(name = "new_event_email_enabled", nullable = false)
    private boolean newEventEmailEnabled = false;

    @Column(name = "schedule_change_email_enabled", nullable = false)
    private boolean scheduleChangeEmailEnabled = false;

    @Column(name = "weekly_agenda_email_enabled", nullable = false)
    private boolean weeklyAgendaEmailEnabled = false;

    @Column(name = "tomorrow_updates_email_enabled", nullable = false)
    private boolean tomorrowUpdatesEmailEnabled = false;

    @Column(name = "weekly_agenda_email_last_sent_date")
    private LocalDate weeklyAgendaEmailLastSentDate;

    @Column(name = "tomorrow_updates_email_last_sent_date")
    private LocalDate tomorrowUpdatesEmailLastSentDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "currently_active_team", referencedColumnName = "team_id")
    private AgendaApplicationTeam currentlyActiveTeam;
}
