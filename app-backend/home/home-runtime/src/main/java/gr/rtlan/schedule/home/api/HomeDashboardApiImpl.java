package gr.rtlan.schedule.home.api;

import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.home.dto.HomeDashboardResponse;
import gr.rtlan.schedule.home.service.HomeDashboardService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class HomeDashboardApiImpl implements HomeDashboardApi {

    private final HomeDashboardService homeDashboardService;

    @Override
    public HomeDashboardResponse getDashboard(UUID teamId, String tz, int topPicksLimit, int latestLimit) {
        return homeDashboardService.load(teamId, tz, topPicksLimit, latestLimit);
    }
}
