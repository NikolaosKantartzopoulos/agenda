package gr.rtlan.schedule.info.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.info.api.errors.InfoErrorCode;
import gr.rtlan.schedule.info.api.errors.InfoException;
import gr.rtlan.schedule.info.repo.FruitsAndVegetablesSeasonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueInfoSeasonEntryValidator implements Validator<String> {

    private final FruitsAndVegetablesSeasonRepository repository;

    @Override
    public void validate(String name) {
        if (repository.existsById(name)) {
            throw InfoException.of(InfoErrorCode.INFO_ENTRY_ALREADY_EXISTS, name);
        }
    }
}
