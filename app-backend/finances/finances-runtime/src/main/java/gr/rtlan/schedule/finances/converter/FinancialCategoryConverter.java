package gr.rtlan.schedule.finances.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.CreateFinancialCategoryContext;
import gr.rtlan.schedule.finances.domain.FinancialCategory;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialCategoryConverter extends Converter<CreateFinancialCategoryContext, FinancialCategory> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "team", source = "team")
    @Mapping(target = "displayName", ignore = true)
    @Mapping(target = "transactionType", source = "request.transactionType")
    @Mapping(target = "hexColor", ignore = true)
    @Mapping(target = "subcategories", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    FinancialCategory convert(@Nullable CreateFinancialCategoryContext source);

    @AfterMapping
    default void applyRequest(CreateFinancialCategoryContext source, @MappingTarget FinancialCategory target) {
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
