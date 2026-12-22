package gr.rtlan.schedule.health.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.dto.HrZoneBpmLimitsDto;
import org.springframework.stereotype.Component;

@Component
public class HrZoneBpmLimitsValidator implements Validator<HrZoneBpmLimitsDto> {

    @Override
    public void validate(HrZoneBpmLimitsDto limits) {
        int z1 = limits.z1MaxBpm();
        int z2 = limits.z2MaxBpm();
        int z3 = limits.z3MaxBpm();
        int z4 = limits.z4MaxBpm();
        int z5 = limits.z5MaxBpm();
        if (!(z1 < z2 && z2 < z3 && z3 < z4 && z4 < z5)) {
            throw HealthException.of(
                HealthErrorCode.VALIDATION_REQUEST_REQUIRED,
                "HR zone BPM limits must be strictly increasing (Z1 < Z2 < Z3 < Z4 < Z5)"
            );
        }
    }
}
