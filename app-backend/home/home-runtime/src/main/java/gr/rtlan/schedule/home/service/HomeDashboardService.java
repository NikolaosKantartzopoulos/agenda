package gr.rtlan.schedule.home.service;

import java.util.UUID;

import gr.rtlan.schedule.home.dto.HomeDashboardResponse;

public interface HomeDashboardService {

    HomeDashboardResponse load(UUID teamId, String tz, int topPicksLimit, int latestLimit);
}
