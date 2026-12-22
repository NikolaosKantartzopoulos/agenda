package gr.rtlan.schedule.shopping.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import gr.rtlan.schedule.shopping.repo.ShoppingSubcategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueShoppingSubcategoryDisplayNameValidator implements Validator<UniqueShoppingSubcategoryDisplayNameContext> {

    private final ShoppingSubcategoryRepository subRepo;

    @Override
    public void validate(UniqueShoppingSubcategoryDisplayNameContext context) {
        boolean duplicate = context.excludeSubcategoryIdOrNull() == null
            ? subRepo.existsByCategory_IdAndDisplayNameIgnoreCase(context.categoryId(), context.displayName())
            : subRepo.existsByCategory_IdAndDisplayNameIgnoreCaseAndIdNot(
                context.categoryId(), context.displayName(), context.excludeSubcategoryIdOrNull()
            );
        if (duplicate) {
            throw ShoppingException.of(ShoppingErrorCode.SUBCATEGORY_ALREADY_EXISTS);
        }
    }
}
