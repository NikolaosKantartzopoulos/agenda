import useApiError from "@/hooks/useApiError";
import {mapTeamError, TeamUiError} from "@/lib/errors/teamErrors";

export default function useTeamError() {
    return useApiError<TeamUiError>(mapTeamError);
}
