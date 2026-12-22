package gr.rtlan.schedule.shopping.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import gr.rtlan.schedule.shopping.repo.ShoppingCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueShoppingCategoryDisplayNameValidator implements Validator<UniqueShoppingCategoryDisplayNameContext> {

    private final ShoppingCategoryRepository categoryRepo;

    @Override
    public void validate(UniqueShoppingCategoryDisplayNameContext context) {
        boolean duplicate = context.excludeCategoryIdOrNull() == null
            ? categoryRepo.existsByTeamIdAndDisplayNameIgnoreCase(context.teamId(), context.displayName())
            : categoryRepo.existsByTeamIdAndDisplayNameIgnoreCaseAndIdNot(
                context.teamId(), context.displayName(), context.excludeCategoryIdOrNull()
            );
        if (duplicate) {
            throw ShoppingException.of(ShoppingErrorCode.CATEGORY_ALREADY_EXISTS);
        }
    }
}
