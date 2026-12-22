package gr.rtlan.schedule.shopping.api;

import jakarta.validation.Valid;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.shopping.dto.CategoryDto;
import gr.rtlan.schedule.shopping.dto.CreateCategoryRequest;
import gr.rtlan.schedule.shopping.dto.CreateItemRequest;
import gr.rtlan.schedule.shopping.dto.CreateSubcategoryRequest;
import gr.rtlan.schedule.shopping.dto.ItemDto;
import gr.rtlan.schedule.shopping.dto.RenameRequest;
import gr.rtlan.schedule.shopping.dto.SubcategoryDto;
import gr.rtlan.schedule.shopping.dto.UpdateItemRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/shopping")
@RequiredArgsConstructor
@Tag(name = "Shopping · Commands")
public class ShoppingCommandRestApi {

    private final ShoppingApi shoppingApi;

    @PostMapping("/categories")
    @Operation(summary = "Create a shopping category")
    public CategoryDto createCategory(@ActiveTeamId UUID teamId,
                                      @RequestBody @Valid CreateCategoryRequest req) {
        return shoppingApi.createCategory(teamId, req);
    }

    @PostMapping("/subcategories")
    @Operation(summary = "Create a shopping subcategory")
    public SubcategoryDto createSubcategory(@ActiveTeamId UUID teamId,
                                            @RequestBody @Valid CreateSubcategoryRequest req) {
        return shoppingApi.createSubcategory(teamId, req);
    }

    @PostMapping("/items")
    @Operation(summary = "Create a shopping item")
    public ItemDto createItem(@ActiveTeamId UUID teamId,
                              @RequestBody @Valid CreateItemRequest req) {
        return shoppingApi.createItem(teamId, req);
    }

    @PostMapping("/items/{itemId}/toggle")
    @Operation(summary = "Toggle a shopping item checked state")
    public ItemDto toggleItem(@ActiveTeamId UUID teamId,
                              @PathVariable UUID itemId) {
        return shoppingApi.toggleItem(teamId, itemId);
    }

    @PatchMapping("/categories/{categoryId}")
    @Operation(summary = "Rename a shopping category")
    public CategoryDto renameCategory(@ActiveTeamId UUID teamId,
                                      @PathVariable UUID categoryId,
                                      @RequestBody @Valid RenameRequest req) {
        return shoppingApi.renameCategory(teamId, categoryId, req);
    }

    @PatchMapping("/subcategories/{subcategoryId}")
    @Operation(summary = "Rename a shopping subcategory")
    public SubcategoryDto renameSubcategory(@ActiveTeamId UUID teamId,
                                            @PathVariable UUID subcategoryId,
                                            @RequestBody @Valid RenameRequest req) {
        return shoppingApi.renameSubcategory(teamId, subcategoryId, req);
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update a shopping item")
    public ItemDto updateItem(@ActiveTeamId UUID teamId,
                              @PathVariable UUID itemId,
                              @RequestBody @Valid UpdateItemRequest req) {
        return shoppingApi.updateItem(teamId, itemId, req);
    }

    @DeleteMapping("/categories/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a shopping category")
    public void deleteCategory(@ActiveTeamId UUID teamId,
                               @PathVariable UUID categoryId) {
        shoppingApi.deleteCategory(teamId, categoryId);
    }

    @DeleteMapping("/subcategories/{subcategoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a shopping subcategory")
    public void deleteSubcategory(@ActiveTeamId UUID teamId,
                                  @PathVariable UUID subcategoryId) {
        shoppingApi.deleteSubcategory(teamId, subcategoryId);
    }

    @DeleteMapping("/items/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a shopping item")
    public void deleteItem(@ActiveTeamId UUID teamId,
                           @PathVariable UUID itemId) {
        shoppingApi.deleteItem(teamId, itemId);
    }
}
