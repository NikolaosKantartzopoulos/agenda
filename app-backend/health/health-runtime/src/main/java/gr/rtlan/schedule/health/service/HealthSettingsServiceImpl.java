package gr.rtlan.schedule.health.service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.security.AppAdminAuthorization;
import gr.rtlan.schedule.health.dto.HrZoneBpmLimitsDto;
import gr.rtlan.schedule.health.dto.MacroRangeDto;
import gr.rtlan.schedule.health.dto.MacroRangeUpsertItem;
import gr.rtlan.schedule.health.dto.UpdateMacroRangesRequest;
import gr.rtlan.schedule.health.dto.UserTargetsRequest;
import gr.rtlan.schedule.health.dto.UserTargetsResponse;
import gr.rtlan.schedule.health.converter.context.CreateHealthUserTargetContext;
import gr.rtlan.schedule.health.domain.HealthMacroRange;
import gr.rtlan.schedule.health.domain.HealthUserTarget;
import gr.rtlan.schedule.health.repo.HealthMacroRangeRepository;
import gr.rtlan.schedule.health.repo.HealthUserTargetRepository;
import gr.rtlan.schedule.health.validator.HrZoneBpmLimitsValidator;
import gr.rtlan.schedule.health.validator.MacroRangeExistsValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;

@Service
@RequiredArgsConstructor
public class HealthSettingsServiceImpl implements HealthSettingsService {

    private static final int DEFAULT_MAINTENANCE_CALORIES = 2100;
    private static final int DEFAULT_TARGET_FIBER_GRAMS = 30;
    /** Inclusive upper BPM per zone; Z2 from 115, Z3 from 135, Z4 from 160, Z5 above 185. */
    private static final int DEFAULT_HR_Z1_MAX = 114;
    private static final int DEFAULT_HR_Z2_MAX = 134;
    private static final int DEFAULT_HR_Z3_MAX = 159;
    private static final int DEFAULT_HR_Z4_MAX = 185;
    private static final int DEFAULT_HR_Z5_MAX = 220;

    private final HealthUserTargetRepository userTargetRepository;
    private final HealthMacroRangeRepository macroRangeRepository;
    private final ConversionService conversionService;
    private final HrZoneBpmLimitsValidator hrZoneBpmLimitsValidator;
    private final MacroRangeExistsValidator macroRangeExistsValidator;
    private final AppAdminAuthorization appAdminAuthorization;

    @Override
    @Transactional(readOnly = true)
    public UserTargetsResponse getUserTargets(UUID teamId, String username) {
        return userTargetRepository.findByTeamIdAndUsername(teamId, username)
            .map(entity -> conversionService.convert(entity, UserTargetsResponse.class))
            .orElse(defaultUserTargets());
    }

    @Override
    @Transactional
    public UserTargetsResponse upsertUserTargets(UUID teamId, String username, UserTargetsRequest request) {
        HealthUserTarget entity = userTargetRepository.findByTeamIdAndUsername(teamId, username)
            .orElseGet(() -> conversionService.convert(
                new CreateHealthUserTargetContext(teamId, username), HealthUserTarget.class));
        entity.setMaintenanceCalories(request.maintenanceCalories());
        entity.setTargetFiberGrams(request.targetFiberGrams());
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        if (request.hrZoneBpm() != null) {
            applyHrZoneBpm(entity, request.hrZoneBpm());
        }
        if (request.dailyNutrients() != null) {
            entity.setDailyNutrients(request.dailyNutrients());
        }
        return conversionService.convert(userTargetRepository.save(entity), UserTargetsResponse.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MacroRangeDto> listMacroRanges() {
        return macroRangeRepository.findAllByOrderByMinCaloriesAsc().stream()
            .map(entity -> conversionService.convert(entity, MacroRangeDto.class))
            .toList();
    }

    @Override
    @Transactional
    public List<MacroRangeDto> replaceMacroRanges(UpdateMacroRangesRequest request) {
        appAdminAuthorization.requireAdmin();

        var existingById = macroRangeRepository.findAll().stream()
            .collect(java.util.stream.Collectors.toMap(HealthMacroRange::getId, range -> range));

        var keptIds = new java.util.HashSet<Long>();
        var result = new ArrayList<MacroRangeDto>();

        for (MacroRangeUpsertItem item : request.ranges()) {
            HealthMacroRange entity;
            if (item.id() != null) {
                macroRangeExistsValidator.validate(item.id());
                entity = existingById.get(item.id());
            } else {
                entity = conversionService.convert(item, HealthMacroRange.class);
            }
            if (item.id() != null) {
                applyMacroRange(entity, item);
            }
            HealthMacroRange saved = macroRangeRepository.save(entity);
            keptIds.add(saved.getId());
            result.add(conversionService.convert(saved, MacroRangeDto.class));
        }

        existingById.values().stream()
            .filter(orphan -> !keptIds.contains(orphan.getId()))
            .forEach(macroRangeRepository::delete);

        return result;
    }

    private void applyMacroRange(HealthMacroRange entity, MacroRangeUpsertItem item) {
        entity.setRangeName(item.rangeName());
        entity.setMinCalories(item.minCalories());
        entity.setMaxCalories(item.maxCalories());
        entity.setMinFat(item.minFat());
        entity.setMaxFat(item.maxFat());
        entity.setMinProtein(item.minProtein());
        entity.setMaxProtein(item.maxProtein());
        entity.setMinCarbs(item.minCarbs());
        entity.setMaxCarbs(item.maxCarbs());
        entity.setMinFiber(item.minFiber());
        entity.setMaxFiber(item.maxFiber());
    }

    private void applyHrZoneBpm(HealthUserTarget entity, HrZoneBpmLimitsDto limits) {
        hrZoneBpmLimitsValidator.validate(limits);
        entity.setHrZ1MaxBpm(limits.z1MaxBpm());
        entity.setHrZ2MaxBpm(limits.z2MaxBpm());
        entity.setHrZ3MaxBpm(limits.z3MaxBpm());
        entity.setHrZ4MaxBpm(limits.z4MaxBpm());
        entity.setHrZ5MaxBpm(limits.z5MaxBpm());
    }

    private static UserTargetsResponse defaultUserTargets() {
        return new UserTargetsResponse(
            DEFAULT_MAINTENANCE_CALORIES,
            DEFAULT_TARGET_FIBER_GRAMS,
            true,
            defaultHrZoneBpm(),
            null
        );
    }

    private static HrZoneBpmLimitsDto defaultHrZoneBpm() {
        return new HrZoneBpmLimitsDto(
            DEFAULT_HR_Z1_MAX,
            DEFAULT_HR_Z2_MAX,
            DEFAULT_HR_Z3_MAX,
            DEFAULT_HR_Z4_MAX,
            DEFAULT_HR_Z5_MAX
        );
    }

}
