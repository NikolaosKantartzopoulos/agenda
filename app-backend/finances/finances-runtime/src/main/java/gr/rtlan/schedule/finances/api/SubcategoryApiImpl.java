package gr.rtlan.schedule.finances.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.SubcategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryDto;
import gr.rtlan.schedule.finances.dto.SubcategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryUpdateRequest;
import gr.rtlan.schedule.finances.service.SubcategoryService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class SubcategoryApiImpl implements SubcategoryApi {

    private final SubcategoryService subcategoryService;

    @Override
    public SubcategoryDto create(UUID teamId, UUID categoryId, SubcategoryCreateRequest req) {
        return subcategoryService.create(teamId, categoryId, req);
    }

    @Override
    public SubcategoryDto update(UUID subcategoryId, UUID teamId, SubcategoryUpdateRequest req) {
        return subcategoryService.update(subcategoryId, teamId, req);
    }

    @Override
    public SubcategoryDto rename(UUID subcategoryId, UUID teamId, SubcategoryRenameRequest req) {
        return subcategoryService.rename(subcategoryId, teamId, req);
    }

    @Override
    public void delete(UUID subcategoryId, UUID teamId, boolean forceIfNoTransactions) {
        subcategoryService.delete(subcategoryId, teamId, forceIfNoTransactions);
    }

    @Override
    public SubcategoryDto get(UUID subcategoryId, UUID teamId) {
        return subcategoryService.get(subcategoryId, teamId);
    }

    @Override
    public List<SubcategoryDto> listByCategory(UUID categoryId, UUID teamId) {
        return subcategoryService.listByCategory(categoryId, teamId);
    }

    @Override
    public List<SubcategoryDto> listByTeam(UUID teamId) {
        return subcategoryService.listByTeam(teamId);
    }

    @Override
    public List<SubcategoryDto> listForCategories(UUID teamId, List<UUID> categoryIds) {
        return subcategoryService.listForCategories(teamId, categoryIds);
    }
}
