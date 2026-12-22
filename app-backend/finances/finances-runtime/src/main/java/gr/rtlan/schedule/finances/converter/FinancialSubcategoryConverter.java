package gr.rtlan.schedule.finances.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.CreateFinancialSubcategoryContext;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialSubcategoryConverter extends Converter<CreateFinancialSubcategoryContext, FinancialSubcategory> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "team", source = "team")
    @Mapping(target = "category", source = "category")
    @Mapping(target = "owner", source = "owner")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "hexColor", ignore = true)
    @Mapping(target = "budgetEntries", ignore = true)
    @Mapping(target = "transactions", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    FinancialSubcategory convert(@Nullable CreateFinancialSubcategoryContext source);

    @AfterMapping
    default void applyRequest(CreateFinancialSubcategoryContext source, @MappingTarget FinancialSubcategory target) {
        target.setDisplayName(source.getRequest().displayName().trim());
        target.setHexColor(normalizeHex(source.getRequest().hexColor()));
    }

    private static String normalizeHex(String hex) {
        if (hex == null || hex.isBlank()) {
            return null;
        }
        return hex.startsWith("#") ? hex : "#" + hex;
    }
}
