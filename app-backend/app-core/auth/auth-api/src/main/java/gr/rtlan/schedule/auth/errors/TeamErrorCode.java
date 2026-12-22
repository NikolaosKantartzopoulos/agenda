package gr.rtlan.schedule.auth.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TeamErrorCode implements ApplicationError {

    TEAM_NOT_FOUND("Team not found", HttpStatus.NOT_FOUND),
    TEAM_NAME_REQUIRED("Team name is required", HttpStatus.BAD_REQUEST),
    TEAM_NAME_TOO_LONG("Team name is too long", HttpStatus.BAD_REQUEST),
    TEAM_ALREADY_EXISTS("A team with that name already exists", HttpStatus.CONFLICT),
    TEAM_DELETE_FORBIDDEN_NOT_ADMIN("Only team admins can delete a team", HttpStatus.FORBIDDEN),
    TEAM_DELETE_NOT_EMPTY_HAS_MEMBERS("Cannot delete a team that still has members", HttpStatus.CONFLICT),

    MEMBERSHIP_NOT_FOUND("Membership not found", HttpStatus.NOT_FOUND),
    MEMBERSHIP_NOT_ACTIVE("Membership is not active", HttpStatus.CONFLICT),
    MEMBERSHIP_ALREADY_ACTIVE("Membership already active", HttpStatus.CONFLICT),
    MEMBERSHIP_ALREADY_INVITED("User is already invited", HttpStatus.CONFLICT),
    MEMBERSHIP_ALREADY_MEMBER("User is already a member", HttpStatus.CONFLICT),
    MEMBERSHIP_INVALID_ROLE("Invalid role", HttpStatus.BAD_REQUEST),
    MEMBERSHIP_CANNOT_REMOVE_SELF_LAST_ADMIN("You cannot remove yourself if you are the last admin", HttpStatus.CONFLICT),
    MEMBERSHIP_TARGET_NOT_FOUND("Target user not found", HttpStatus.NOT_FOUND),
    MEMBERSHIP_FORBIDDEN_NOT_ADMIN("Only admins can manage members", HttpStatus.FORBIDDEN),

    INVITE_TARGET_NOT_FOUND("Invitee not found", HttpStatus.NOT_FOUND),
    INVITE_ALREADY_SENT("An invite is already pending for that user", HttpStatus.CONFLICT),
    INVITE_NOT_PENDING("No pending invite to act on", HttpStatus.CONFLICT),
    INVITE_FORBIDDEN_NOT_ADMIN("Only admins can send invites", HttpStatus.FORBIDDEN),

    ACTIVE_TEAM_NOT_SET("No active team selected", HttpStatus.CONFLICT),
    ACTIVE_TEAM_FORBIDDEN_NOT_MEMBER("You are not a member of that team", HttpStatus.FORBIDDEN),
    ACTIVE_TEAM_STATUS_NOT_ACTIVE("Your membership is not active", HttpStatus.CONFLICT),

    VALIDATION_INVALID_USERNAME("Invalid username", HttpStatus.BAD_REQUEST),
    VALIDATION_INVALID_TEAM_ID("Invalid team id", HttpStatus.BAD_REQUEST);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
