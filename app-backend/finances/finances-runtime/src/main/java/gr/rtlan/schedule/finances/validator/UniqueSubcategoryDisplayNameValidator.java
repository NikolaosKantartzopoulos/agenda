package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class UniqueSubcategoryDisplayNameValidator implements Validator<UniqueSubcategoryDisplayNameContext> {

    private final FinancialSubcategoryRepository subcategoryRepo;

    @Override
    public void validate(UniqueSubcategoryDisplayNameContext context) {
        boolean duplicate = context.excludeSubcategoryIdOrNull() == null
            ? subcategoryRepo.existsByCategory_IdAndDisplayNameIgnoreCase(
                context.categoryId(), context.displayName()
            )
            : subcategoryRepo.existsByCategory_IdAndDisplayNameIgnoreCaseAndIdNot(
                context.categoryId(), context.displayName(), context.excludeSubcategoryIdOrNull()
            );
        if (duplicate) {
            throw FinancesException.of(FinancesApplicationError.SUBCATEGORY_ALREADY_EXISTS)
                .withMeta(Map.of("categoryId", context.categoryId(), "displayName", context.displayName()));
        }
    }
}
