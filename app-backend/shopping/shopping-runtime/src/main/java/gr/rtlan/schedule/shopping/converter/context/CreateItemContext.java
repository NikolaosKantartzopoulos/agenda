package gr.rtlan.schedule.shopping.converter.context;

import gr.rtlan.schedule.shopping.domain.ShoppingSubcategory;
import gr.rtlan.schedule.shopping.dto.CreateItemRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateItemContext {

    private final CreateItemRequest request;
    private final ShoppingSubcategory subcategory;
}
