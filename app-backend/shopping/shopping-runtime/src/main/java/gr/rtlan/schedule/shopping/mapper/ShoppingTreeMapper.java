package gr.rtlan.schedule.shopping.mapper;

import gr.rtlan.schedule.shopping.dto.CategoryWithTreeDto;
import gr.rtlan.schedule.shopping.dto.ItemBriefDto;
import gr.rtlan.schedule.shopping.dto.SubcategoryWithItemsDto;
import gr.rtlan.schedule.shopping.domain.ShoppingCategory;

import java.util.List;

public final class ShoppingTreeMapper {

    private ShoppingTreeMapper() {}

    public static List<CategoryWithTreeDto> toTreeDto(List<ShoppingCategory> categories) {
        return categories.stream()
            .map(ShoppingTreeMapper::toCategoryWithTreeDto)
            .toList();
    }

    private static CategoryWithTreeDto toCategoryWithTreeDto(ShoppingCategory category) {
        return new CategoryWithTreeDto(
            category.getId(),
            category.getDisplayName(),
            category.getSubcategories().stream()
                .map(subcategory -> new SubcategoryWithItemsDto(
                    subcategory.getId(),
                    subcategory.getDisplayName(),
                    subcategory.getItems().stream()
                        .map(item -> new ItemBriefDto(
                            item.getId(),
                            item.getDisplayName(),
                            item.getEmoji(),
                            item.isSelected(),
                            item.getTimesTouched()
                        ))
                        .toList()
                ))
                .toList()
        );
    }
}
