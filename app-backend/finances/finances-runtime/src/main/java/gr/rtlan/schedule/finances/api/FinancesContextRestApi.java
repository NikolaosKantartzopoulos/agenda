package gr.rtlan.schedule.finances.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/v1/finances/context")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Finances · Context")
public class FinancesContextRestApi {

    private final FinancesContextApi financesContextApi;

    @GetMapping
    @Operation(summary = "Get finances context for the active team")
    public FinancesContextResponse getContext(@ActiveTeamId UUID teamId) {
        return financesContextApi.getContext(teamId);
    }
}
