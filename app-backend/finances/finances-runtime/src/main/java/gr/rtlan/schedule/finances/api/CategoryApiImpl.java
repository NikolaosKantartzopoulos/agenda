package gr.rtlan.schedule.finances.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.CategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.CategoryDto;
import gr.rtlan.schedule.finances.dto.CategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.CategoryUpdateRequest;
import gr.rtlan.schedule.finances.service.CategoryService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class CategoryApiImpl implements CategoryApi {

    private final CategoryService categoryService;

    @Override
    public CategoryDto create(UUID teamId, CategoryCreateRequest req) {
        return categoryService.create(teamId, req);
    }

    @Override
    public CategoryDto update(UUID categoryId, UUID teamId, CategoryUpdateRequest req) {
        return categoryService.update(categoryId, teamId, req);
    }

    @Override
    public CategoryDto rename(UUID categoryId, UUID teamId, CategoryRenameRequest req) {
        return categoryService.rename(categoryId, teamId, req);
    }

    @Override
    public void delete(UUID categoryId, UUID teamId, boolean forceIfNoTransactions) {
        categoryService.delete(categoryId, teamId, forceIfNoTransactions);
    }

    @Override
    public CategoryDto get(UUID categoryId, UUID teamId) {
        return categoryService.get(categoryId, teamId);
    }

    @Override
    public List<CategoryDto> listByTeam(UUID teamId) {
        return categoryService.listByTeam(teamId);
    }
}
