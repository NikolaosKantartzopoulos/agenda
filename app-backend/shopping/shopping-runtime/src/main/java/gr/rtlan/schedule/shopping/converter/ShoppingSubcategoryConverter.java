package gr.rtlan.schedule.shopping.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.shopping.converter.context.CreateSubcategoryContext;
import gr.rtlan.schedule.shopping.domain.ShoppingSubcategory;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface ShoppingSubcategoryConverter extends Converter<CreateSubcategoryContext, ShoppingSubcategory> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "category", source = "category")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "items", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override

    ShoppingSubcategory convert(@Nullable CreateSubcategoryContext source);

    @AfterMapping
    default void trimDisplayName(CreateSubcategoryContext source, @MappingTarget ShoppingSubcategory target) {
        target.setDisplayName(source.getRequest().displayName().trim());
    }
}
