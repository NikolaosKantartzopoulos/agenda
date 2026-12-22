package gr.rtlan.schedule.health.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import org.springframework.stereotype.Component;

@Component
public class HealthDailyLogPathDateValidator implements Validator<HealthDailyLogPathDateContext> {

    @Override
    public void validate(HealthDailyLogPathDateContext context) {
        if (!context.pathDate().equals(context.bodyDate())) {
            throw HealthException.of(HealthErrorCode.LOG_DATE_MISMATCH);
        }
    }
}
