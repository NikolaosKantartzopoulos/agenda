import { translate as tr } from '@/i18n/translate';
import {
    mapValidationUiError,
    NormalizedApiError,
    DefaultMessageRegistry,
} from "@/lib/errors/errorCore";

export type TeamUiError = {
    title: string;
    description?: string;
    severity: "info" | "warning" | "error";
    fieldErrors?: Record<string, string>;
};

// default messages when server sends only codes
export const TEAM_ERROR_MESSAGES: DefaultMessageRegistry = {
    get team_not_found() { return tr("Team not found."); },
    get team_name_required() { return tr("Please enter a team name."); },
    get team_name_too_long() { return tr("Team name is too long."); },
    get team_already_exists() { return tr("A team with that name already exists."); },
    get team_delete_forbidden_not_admin() { return tr("Only team admins can delete a team."); },
    get team_delete_not_empty_has_members() { return tr("Cannot delete a team that still has members."); },

    get membership_not_found() { return tr("Membership not found."); },
    get membership_not_active() { return tr("Membership is not active."); },
    get membership_already_active() { return tr("Membership already active."); },
    get membership_already_invited() { return tr("User is already invited."); },
    get membership_already_member() { return tr("User is already a member."); },
    get membership_invalid_role() { return tr("Invalid role."); },
    get membership_cannot_remove_self_last_admin() { return tr("You can't remove yourself if you're the last admin."); },
    get membership_target_not_found() { return tr("Target user not found."); },
    get membership_forbidden_not_admin() { return tr("Only admins can manage members."); },

    get invite_target_not_found() { return tr("Invitee not found."); },
    get invite_already_sent() { return tr("An invite is already pending for that user."); },
    get invite_not_pending() { return tr("No pending invite to act on."); },
    get invite_forbidden_not_admin() { return tr("Only admins can send invites."); },

    get active_team_forbidden_not_member() { return tr("You are not a member of that team."); },
    get active_team_not_set() { return tr("No active team selected. Choose a team to continue."); },
    get active_team_status_not_active() { return tr("Your membership is not active."); },

    get validation_invalid_username() { return tr("Invalid username."); },
    get validation_invalid_team_id() { return tr("Invalid team id."); },

    get data_integrity() { return tr("Operation conflicts with existing data."); },
    get malformed_json() { return tr("Malformed request body."); },
    get validation_error() { return tr("Validation failed."); },
    get unhandled_exception() { return tr("Something went wrong. Please try again."); },
};

const fallback = (e: NormalizedApiError): TeamUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapTeamError(err: NormalizedApiError): TeamUiError {
    const code = (err.code ?? "unknown_error").toLowerCase();

    if (code === "validation_error") {
        return mapValidationUiError(err);
    }

    switch (code) {
        case "team_already_exists":
            return {
                title: tr("Team already exists"),
                description: tr("Try a different name."),
                severity: "warning",
                fieldErrors: { teamName: tr("This team name is already in use.") },
            };
        case "active_team_forbidden_not_member":
            return { title: tr("Team access denied"), description: err.message || tr("You are not a member of that team."), severity: "warning" };
        case "active_team_not_set":
            return { title: tr("No active team"), description: err.message || tr("Choose a team to continue."), severity: "warning" };
        case "team_delete_not_empty_has_members":
            return { title: tr("Cannot delete team"), description: tr("It still has members."), severity: "error" };
        case "membership_forbidden_not_admin":
        case "invite_forbidden_not_admin":
        case "team_delete_forbidden_not_admin":
            return { title: tr("Admins only"), description: tr("You don’t have permission."), severity: "error" };
        case "data_integrity":
            return {
                title: tr("Conflict with existing data"),
                description: err.message || TEAM_ERROR_MESSAGES.data_integrity,
                severity: "warning",
            };
        default:
            return fallback(err);
    }
}
