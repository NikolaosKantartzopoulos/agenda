package gr.rtlan.schedule.home.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.common.openapi.StandardSecuredResponses;
import gr.rtlan.schedule.home.dto.HomeDashboardResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/home")
@RequiredArgsConstructor
@Tag(name = "Home · Dashboard")
@StandardSecuredResponses
public class HomeDashboardRestApi {

    private final HomeDashboardApi homeDashboardApi;

    @GetMapping("/dashboard")
    @Operation(summary = "Home dashboard bundle (agenda, transactions, finances context)")
    public HomeDashboardResponse getDashboard(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "tz", required = false) String tz,
        @RequestParam(name = "topPicksLimit", defaultValue = "18") int topPicksLimit,
        @RequestParam(name = "latestLimit", defaultValue = "5") int latestLimit
    ) {
        return homeDashboardApi.getDashboard(teamId, tz, topPicksLimit, latestLimit);
    }
}
