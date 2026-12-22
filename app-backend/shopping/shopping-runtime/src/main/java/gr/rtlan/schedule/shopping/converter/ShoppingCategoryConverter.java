package gr.rtlan.schedule.shopping.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.shopping.domain.ShoppingCategory;
import gr.rtlan.schedule.shopping.dto.CreateCategoryRequest;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface ShoppingCategoryConverter extends Converter<CreateCategoryRequest, ShoppingCategory> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "teamId", source = "teamId")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "subcategories", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override

    ShoppingCategory convert(@Nullable CreateCategoryRequest source);

    @AfterMapping
    default void trimDisplayName(CreateCategoryRequest source, @MappingTarget ShoppingCategory target) {
        target.setDisplayName(source.displayName().trim());
    }
}
