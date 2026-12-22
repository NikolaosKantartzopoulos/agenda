package gr.rtlan.schedule.finances.mapper;

import java.util.UUID;

import gr.rtlan.schedule.finances.dto.SubcategoryDto;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
public final class SubcategoryMapper {

    private SubcategoryMapper() {}

    public static SubcategoryDto toDto(FinancialSubcategory subcategory) {
        UUID teamId = subcategory.getTeam() != null ? subcategory.getTeam().getTeamId() : null;
        UUID categoryId = subcategory.getCategory() != null ? subcategory.getCategory().getId() : null;

        String ownerUsername = subcategory.getOwner() != null ? subcategory.getOwner().getUsername() : null;
        String effectiveColor = subcategory.getOwner() != null
            ? subcategory.getOwner().getPrimaryColorHex()
            : subcategory.getHexColor();

        return new SubcategoryDto(
            subcategory.getId(),
            teamId,
            categoryId,
            subcategory.getDisplayName(),
            subcategory.getHexColor(),
            ownerUsername,
            effectiveColor,
            subcategory.getCreatedAt(),
            subcategory.getUpdatedAt()
        );
    }
}
