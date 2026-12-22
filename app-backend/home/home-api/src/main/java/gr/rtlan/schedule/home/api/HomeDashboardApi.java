package gr.rtlan.schedule.home.api;

import java.util.UUID;

import gr.rtlan.schedule.home.dto.HomeDashboardResponse;

public interface HomeDashboardApi {

    HomeDashboardResponse getDashboard(UUID teamId, String tz, int topPicksLimit, int latestLimit);
}
