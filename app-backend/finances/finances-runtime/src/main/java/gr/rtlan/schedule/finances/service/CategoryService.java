package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.CategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.CategoryDto;
import gr.rtlan.schedule.finances.dto.CategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.CategoryUpdateRequest;
import java.util.List;
import java.util.UUID;

public interface CategoryService {
    CategoryDto create(UUID teamId, CategoryCreateRequest req);
    CategoryDto update(UUID categoryId, UUID teamId, CategoryUpdateRequest req);
    CategoryDto rename(UUID categoryId, UUID teamId, CategoryRenameRequest req);
    void delete(UUID categoryId, UUID teamId, boolean forceIfNoTransactions);
    CategoryDto get(UUID categoryId, UUID teamId);
    List<CategoryDto> listByTeam(UUID teamId);
}
