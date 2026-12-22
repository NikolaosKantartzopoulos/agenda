package gr.rtlan.schedule.targets.api;

import gr.rtlan.schedule.targets.dto.CreateTargetRequest;
import gr.rtlan.schedule.targets.dto.TargetDto;
import gr.rtlan.schedule.targets.dto.UpdateEmojiRequest;
import gr.rtlan.schedule.targets.dto.UpdateTargetDescriptionRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface TargetsApi {

    List<TargetDto> getAllTargets(UUID teamId, String userId, String periodParam, LocalDate dateFrom);

    List<TargetDto> getFailedLongTermTargets(UUID teamId, String userId);

    List<TargetDto> getCompletedLongTermTargets(UUID teamId, String userId);

    TargetDto getTargetById(UUID teamId, String userId, UUID id);

    TargetDto createTarget(UUID teamId, String userId, CreateTargetRequest request);

    TargetDto markComplete(UUID teamId, String userId, UUID id, LocalDate explicitDate);

    TargetDto removeDate(UUID teamId, String userId, UUID id, LocalDate date);

    TargetDto updateDescription(UUID teamId, String userId, UUID id, UpdateTargetDescriptionRequest request);

    TargetDto updateEmoji(UUID teamId, String userId, UUID id, UpdateEmojiRequest request);

    TargetDto markFailed(UUID teamId, String userId, UUID id);

    void deleteTargetRow(UUID teamId, String userId, UUID id);
}
