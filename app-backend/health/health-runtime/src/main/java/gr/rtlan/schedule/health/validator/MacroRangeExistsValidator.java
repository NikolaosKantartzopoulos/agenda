package gr.rtlan.schedule.health.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.repo.HealthMacroRangeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MacroRangeExistsValidator implements Validator<Long> {

    private final HealthMacroRangeRepository macroRangeRepository;

    @Override
    public void validate(Long macroRangeId) {
        if (macroRangeId == null || !macroRangeRepository.existsById(macroRangeId)) {
            throw HealthException.of(HealthErrorCode.MACRO_RANGE_NOT_FOUND, "id=" + macroRangeId);
        }
    }
}
