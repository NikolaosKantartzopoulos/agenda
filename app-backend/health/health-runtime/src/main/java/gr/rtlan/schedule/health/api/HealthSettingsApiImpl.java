package gr.rtlan.schedule.health.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.health.dto.MacroRangeDto;
import gr.rtlan.schedule.health.dto.UpdateMacroRangesRequest;
import gr.rtlan.schedule.health.dto.UserTargetsRequest;
import gr.rtlan.schedule.health.dto.UserTargetsResponse;
import gr.rtlan.schedule.health.service.HealthSettingsService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class HealthSettingsApiImpl implements HealthSettingsApi {

    private final HealthSettingsService healthSettingsService;

    @Override
    public UserTargetsResponse getUserTargets(UUID teamId, String username) {
        return healthSettingsService.getUserTargets(teamId, username);
    }

    @Override
    public UserTargetsResponse upsertUserTargets(UUID teamId, String username, UserTargetsRequest request) {
        return healthSettingsService.upsertUserTargets(teamId, username, request);
    }

    @Override
    public List<MacroRangeDto> listMacroRanges() {
        return healthSettingsService.listMacroRanges();
    }

    @Override
    public List<MacroRangeDto> replaceMacroRanges(UpdateMacroRangesRequest request) {
        return healthSettingsService.replaceMacroRanges(request);
    }
}
