package gr.rtlan.schedule.finances.api;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.SubcategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryDto;
import gr.rtlan.schedule.finances.dto.SubcategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.SubcategoryUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Validated
@RequestMapping("/api/v1/finances")
@Tag(name = "Finances · Subcategories")
public class SubcategoryRestApi {

    private final SubcategoryApi subcategoryApi;

    @PostMapping("/categories/{categoryId}/subcategories")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a subcategory under a category")
    public SubcategoryDto create(@ActiveTeamId UUID teamId,
                                 @PathVariable UUID categoryId,
                                 @Valid @RequestBody SubcategoryCreateRequest req) {
        return subcategoryApi.create(teamId, categoryId, req);
    }

    @GetMapping("/categories/{categoryId}/subcategories")
    @Operation(summary = "List subcategories for a category")
    public List<SubcategoryDto> listByCategory(@ActiveTeamId UUID teamId,
                                               @PathVariable UUID categoryId) {
        return subcategoryApi.listByCategory(categoryId, teamId);
    }

    @GetMapping("/subcategories/{subcategoryId}")
    @Operation(summary = "Get a subcategory by id")
    public SubcategoryDto get(@ActiveTeamId UUID teamId,
                              @PathVariable UUID subcategoryId) {
        return subcategoryApi.get(subcategoryId, teamId);
    }

    @GetMapping("/subcategories")
    @Operation(summary = "List all subcategories for the active team")
    public List<SubcategoryDto> listAllForTeam(@ActiveTeamId UUID teamId) {
        return subcategoryApi.listByTeam(teamId);
    }

    @GetMapping(value = "/subcategories", params = "categoryIds")
    @Operation(summary = "List subcategories for selected categories")
    public List<SubcategoryDto> listForCategories(@ActiveTeamId UUID teamId,
                                                  @RequestParam List<UUID> categoryIds) {
        return subcategoryApi.listForCategories(teamId, categoryIds);
    }

    @PutMapping("/subcategories/{subcategoryId}")
    @Operation(summary = "Update a subcategory")
    public SubcategoryDto update(@ActiveTeamId UUID teamId,
                                 @PathVariable UUID subcategoryId,
                                 @Valid @RequestBody SubcategoryUpdateRequest req) {
        return subcategoryApi.update(subcategoryId, teamId, req);
    }

    @PatchMapping("/subcategories/{subcategoryId}/rename")
    @Operation(summary = "Rename a subcategory")
    public SubcategoryDto rename(@ActiveTeamId UUID teamId,
                                 @PathVariable UUID subcategoryId,
                                 @Valid @RequestBody SubcategoryRenameRequest req) {
        return subcategoryApi.rename(subcategoryId, teamId, req);
    }

    @DeleteMapping("/subcategories/{subcategoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a subcategory")
    public void delete(@ActiveTeamId UUID teamId,
                       @PathVariable UUID subcategoryId,
                       @RequestParam(defaultValue = "false") boolean forceIfNoTransactions) {
        subcategoryApi.delete(subcategoryId, teamId, forceIfNoTransactions);
    }
}
