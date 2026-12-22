package gr.rtlan.schedule.shopping.converter.context;

import gr.rtlan.schedule.shopping.domain.ShoppingCategory;
import gr.rtlan.schedule.shopping.dto.CreateSubcategoryRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateSubcategoryContext {

    private final CreateSubcategoryRequest request;
    private final ShoppingCategory category;
}
