package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueCategoryDisplayNameValidator implements Validator<UniqueCategoryDisplayNameContext> {

    private final FinancialCategoryRepository categoryRepo;

    @Override
    public void validate(UniqueCategoryDisplayNameContext context) {
        boolean duplicate = context.excludeCategoryIdOrNull() == null
            ? categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCase(context.teamId(), context.displayName())
            : categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCaseAndIdNot(
                context.teamId(), context.displayName(), context.excludeCategoryIdOrNull()
            );
        if (duplicate) {
            throw FinancesException.of(FinancesApplicationError.CATEGORY_ALREADY_EXISTS)
                .withMeta(Map.of("teamId", context.teamId(), "displayName", context.displayName()));
        }
    }
}
