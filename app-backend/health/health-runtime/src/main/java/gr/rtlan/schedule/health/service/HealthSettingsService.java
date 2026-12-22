package gr.rtlan.schedule.health.service;

import java.util.List;
import java.util.UUID;
import gr.rtlan.schedule.health.dto.MacroRangeDto;
import gr.rtlan.schedule.health.dto.UpdateMacroRangesRequest;
import gr.rtlan.schedule.health.dto.UserTargetsRequest;
import gr.rtlan.schedule.health.dto.UserTargetsResponse;

public interface HealthSettingsService {
    UserTargetsResponse getUserTargets(UUID teamId, String username);
    UserTargetsResponse upsertUserTargets(UUID teamId, String username, UserTargetsRequest request);
    List<MacroRangeDto> listMacroRanges();
    List<MacroRangeDto> replaceMacroRanges(UpdateMacroRangesRequest request);
}
