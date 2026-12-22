package gr.rtlan.schedule.shopping.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.shopping.dto.CategoryDto;
import gr.rtlan.schedule.shopping.dto.CategoryWithTreeDto;
import gr.rtlan.schedule.shopping.dto.CreateCategoryRequest;
import gr.rtlan.schedule.shopping.dto.CreateItemRequest;
import gr.rtlan.schedule.shopping.dto.CreateSubcategoryRequest;
import gr.rtlan.schedule.shopping.dto.ItemDto;
import gr.rtlan.schedule.shopping.dto.RenameRequest;
import gr.rtlan.schedule.shopping.dto.SubcategoryDto;
import gr.rtlan.schedule.shopping.dto.UpdateItemRequest;
import gr.rtlan.schedule.shopping.service.ShoppingCrudService;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class ShoppingApiImpl implements ShoppingApi {

    private final ShoppingCrudService shoppingCrudService;

    @Override
    public List<CategoryWithTreeDto> fetchAllForTeam(UUID teamId) {
        return shoppingCrudService.fetchAllForTeam(teamId);
    }
    @Override
    public CategoryDto createCategory(UUID teamId, CreateCategoryRequest req) {
        return shoppingCrudService.createCategory(teamId, req);
    }
    @Override
    public CategoryDto renameCategory(UUID teamId, UUID categoryId, RenameRequest req) {
        return shoppingCrudService.renameCategory(teamId, categoryId, req);
    }
    @Override
    public void deleteCategory(UUID teamId, UUID categoryId) {
        shoppingCrudService.deleteCategory(teamId, categoryId);
    }
    @Override
    public SubcategoryDto createSubcategory(UUID teamId, CreateSubcategoryRequest req) {
        return shoppingCrudService.createSubcategory(teamId, req);
    }
    @Override
    public SubcategoryDto renameSubcategory(UUID teamId, UUID subcategoryId, RenameRequest req) {
        return shoppingCrudService.renameSubcategory(teamId, subcategoryId, req);
    }
    @Override
    public void deleteSubcategory(UUID teamId, UUID subcategoryId) {
        shoppingCrudService.deleteSubcategory(teamId, subcategoryId);
    }
    @Override
    public ItemDto createItem(UUID teamId, CreateItemRequest req) {
        return shoppingCrudService.createItem(teamId, req);
    }
    @Override
    public ItemDto updateItem(UUID teamId, UUID itemId, UpdateItemRequest req) {
        return shoppingCrudService.updateItem(teamId, itemId, req);
    }
    @Override
    public ItemDto toggleItem(UUID teamId, UUID itemId) {
        return shoppingCrudService.toggleItem(teamId, itemId);
    }
    @Override
    public void deleteItem(UUID teamId, UUID itemId) {
        shoppingCrudService.deleteItem(teamId, itemId);
    }
}
