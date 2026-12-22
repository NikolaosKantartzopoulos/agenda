package gr.rtlan.schedule.shopping.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import gr.rtlan.schedule.shopping.repo.ShoppingItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueShoppingItemDisplayNameValidator implements Validator<UniqueShoppingItemDisplayNameContext> {

    private final ShoppingItemRepository itemRepo;

    @Override
    public void validate(UniqueShoppingItemDisplayNameContext context) {
        boolean duplicate = context.excludeItemIdOrNull() == null
            ? itemRepo.existsBySubcategory_IdAndDisplayNameIgnoreCase(context.subcategoryId(), context.displayName())
            : itemRepo.existsBySubcategory_IdAndDisplayNameIgnoreCaseAndIdNot(
                context.subcategoryId(), context.displayName(), context.excludeItemIdOrNull()
            );
        if (duplicate) {
            throw ShoppingException.of(ShoppingErrorCode.ITEM_ALREADY_EXISTS);
        }
    }
}
