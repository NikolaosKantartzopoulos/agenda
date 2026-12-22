package gr.rtlan.schedule.auth.support;

import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class TeamDataIntegrityMapper {

    private static final Pattern PG_UNIQUE_CONSTRAINT = Pattern.compile(
        "unique constraint \"([^\"]+)\"",
        Pattern.CASE_INSENSITIVE
    );

    private static final Map<String, TeamErrorCode> BY_CONSTRAINT = Map.of(
        "uq_agenda_team_name_ci", TeamErrorCode.TEAM_ALREADY_EXISTS
    );

    private TeamDataIntegrityMapper() {}

    public static Optional<TeamErrorCode> map(DataIntegrityViolationException ex) {
        if (ex == null) {
            return Optional.empty();
        }
        return constraintName(ex).map(name -> name.toLowerCase(Locale.ROOT)).map(BY_CONSTRAINT::get);
    }

    public static TeamException toTeamException(DataIntegrityViolationException ex) {
        return TeamException.of(map(ex).orElseThrow(() -> ex));
    }

    private static Optional<String> constraintName(DataIntegrityViolationException ex) {
        Throwable cause = ex.getCause();
        while (cause != null) {
            if (cause instanceof ConstraintViolationException cve && cve.getConstraintName() != null) {
                return Optional.of(cve.getConstraintName());
            }
            cause = cause.getCause();
        }
        String message = ex.getMostSpecificCause() != null
            ? ex.getMostSpecificCause().getMessage()
            : ex.getMessage();
        if (message == null) {
            return Optional.empty();
        }
        Matcher matcher = PG_UNIQUE_CONSTRAINT.matcher(message);
        if (matcher.find()) {
            return Optional.of(matcher.group(1));
        }
        return Optional.empty();
    }
}
