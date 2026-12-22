package gr.rtlan.schedule.shopping.service;

import gr.rtlan.schedule.shopping.dto.CategoryDto;
import gr.rtlan.schedule.shopping.dto.CategoryWithTreeDto;
import gr.rtlan.schedule.shopping.dto.CreateCategoryRequest;
import gr.rtlan.schedule.shopping.dto.CreateItemRequest;
import gr.rtlan.schedule.shopping.dto.CreateSubcategoryRequest;
import gr.rtlan.schedule.shopping.dto.ItemDto;
import gr.rtlan.schedule.shopping.dto.RenameRequest;
import gr.rtlan.schedule.shopping.dto.SubcategoryDto;
import gr.rtlan.schedule.shopping.dto.UpdateItemRequest;
import java.util.List;
import java.util.UUID;

public interface ShoppingCrudService {
    List<CategoryWithTreeDto> fetchAllForTeam(UUID teamId);
    CategoryDto createCategory(UUID teamId, CreateCategoryRequest req);
    CategoryDto renameCategory(UUID teamId, UUID categoryId, RenameRequest req);
    void deleteCategory(UUID teamId, UUID categoryId);
    SubcategoryDto createSubcategory(UUID teamId, CreateSubcategoryRequest req);
    SubcategoryDto renameSubcategory(UUID teamId, UUID subcategoryId, RenameRequest req);
    void deleteSubcategory(UUID teamId, UUID subcategoryId);
    ItemDto createItem(UUID teamId, CreateItemRequest req);
    ItemDto updateItem(UUID teamId, UUID itemId, UpdateItemRequest req);
    ItemDto toggleItem(UUID teamId, UUID itemId);
    void deleteItem(UUID teamId, UUID itemId);
}
