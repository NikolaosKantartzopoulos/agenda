package gr.rtlan.schedule.health.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.repo.HealthDailyLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueHealthDailyLogValidator implements Validator<UniqueHealthDailyLogContext> {

    private final HealthDailyLogRepository repository;

    @Override
    public void validate(UniqueHealthDailyLogContext context) {
        if (repository.existsByIdTeamIdAndIdUsernameAndIdLogDate(
            context.teamId(), context.username(), context.logDate()
        )) {
            throw HealthException.of(HealthErrorCode.DAILY_LOG_ALREADY_EXISTS);
        }
    }
}
