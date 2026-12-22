package gr.rtlan.schedule.shopping.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.shopping.converter.context.CreateItemContext;
import gr.rtlan.schedule.shopping.domain.ShoppingItem;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface ShoppingItemConverter extends Converter<CreateItemContext, ShoppingItem> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "subcategory", source = "subcategory")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "emoji", source = "request.emoji")
    @Mapping(target = "selected", constant = "false")
    @Mapping(target = "timesTouched", constant = "0")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override

    ShoppingItem convert(@Nullable CreateItemContext source);

    @AfterMapping
    default void trimDisplayName(CreateItemContext source, @MappingTarget ShoppingItem target) {
        target.setDisplayName(source.getRequest().displayName().trim());
    }
}
