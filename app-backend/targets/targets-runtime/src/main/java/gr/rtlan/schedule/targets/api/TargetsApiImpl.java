package gr.rtlan.schedule.targets.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.targets.dto.CreateTargetRequest;
import gr.rtlan.schedule.targets.dto.TargetDto;
import gr.rtlan.schedule.targets.dto.UpdateEmojiRequest;
import gr.rtlan.schedule.targets.dto.UpdateTargetDescriptionRequest;
import gr.rtlan.schedule.targets.service.TargetService;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class TargetsApiImpl implements TargetsApi {

    private final TargetService targetService;

    @Override
    public List<TargetDto> getAllTargets(UUID teamId, String userId, String periodParam, LocalDate dateFrom) {
        return targetService.getAllTargets(teamId, userId, periodParam, dateFrom);
    }
    @Override
    public List<TargetDto> getFailedLongTermTargets(UUID teamId, String userId) {
        return targetService.getFailedLongTermTargets(teamId, userId);
    }
    @Override
    public List<TargetDto> getCompletedLongTermTargets(UUID teamId, String userId) {
        return targetService.getCompletedLongTermTargets(teamId, userId);
    }
    @Override
    public TargetDto getTargetById(UUID teamId, String userId, UUID id) {
        return targetService.getTargetById(teamId, userId, id);
    }
    @Override
    public TargetDto createTarget(UUID teamId, String userId, CreateTargetRequest request) {
        return targetService.createTarget(teamId, userId, request);
    }
    @Override
    public TargetDto markComplete(UUID teamId, String userId, UUID id, LocalDate explicitDate) {
        return targetService.markComplete(teamId, userId, id, explicitDate);
    }
    @Override
    public TargetDto removeDate(UUID teamId, String userId, UUID id, LocalDate date) {
        return targetService.removeDate(teamId, userId, id, date);
    }
    @Override
    public TargetDto updateDescription(UUID teamId, String userId, UUID id, UpdateTargetDescriptionRequest request) {
        return targetService.updateDescription(teamId, userId, id, request);
    }
    @Override
    public TargetDto updateEmoji(UUID teamId, String userId, UUID id, UpdateEmojiRequest request) {
        return targetService.updateEmoji(teamId, userId, id, request);
    }
    @Override
    public TargetDto markFailed(UUID teamId, String userId, UUID id) {
        return targetService.markFailed(teamId, userId, id);
    }
    @Override
    public void deleteTargetRow(UUID teamId, String userId, UUID id) {
        targetService.deleteTargetRow(teamId, userId, id);
    }
}
