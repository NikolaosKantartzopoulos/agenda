package gr.rtlan.schedule.finances.api;

import gr.rtlan.schedule.finances.dto.SubcategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryDto;
import gr.rtlan.schedule.finances.dto.SubcategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryUpdateRequest;

import java.util.List;
import java.util.UUID;

public interface SubcategoryApi {

    SubcategoryDto create(UUID teamId, UUID categoryId, SubcategoryCreateRequest req);

    SubcategoryDto update(UUID subcategoryId, UUID teamId, SubcategoryUpdateRequest req);

    SubcategoryDto rename(UUID subcategoryId, UUID teamId, SubcategoryRenameRequest req);

    void delete(UUID subcategoryId, UUID teamId, boolean forceIfNoTransactions);

    SubcategoryDto get(UUID subcategoryId, UUID teamId);

    List<SubcategoryDto> listByCategory(UUID categoryId, UUID teamId);

    List<SubcategoryDto> listByTeam(UUID teamId);

    List<SubcategoryDto> listForCategories(UUID teamId, List<UUID> categoryIds);
}
