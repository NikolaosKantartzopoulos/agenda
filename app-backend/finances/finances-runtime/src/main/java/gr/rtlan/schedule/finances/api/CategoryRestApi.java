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
import gr.rtlan.schedule.finances.dto.CategoryCreateRequest;
import gr.rtlan.schedule.finances.dto.CategoryDto;
import gr.rtlan.schedule.finances.dto.CategoryRenameRequest;
import gr.rtlan.schedule.finances.dto.CategoryUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Validated
@RequestMapping("/api/v1/finances/categories")
@Tag(name = "Finances · Categories")
public class CategoryRestApi {

    private final CategoryApi categoryApi;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a category")
    public CategoryDto create(@ActiveTeamId UUID teamId,
                              @Valid @RequestBody CategoryCreateRequest req) {
        return categoryApi.create(teamId, req);
    }

    @GetMapping
    @Operation(summary = "List categories for the active team")
    public List<CategoryDto> list(@ActiveTeamId UUID teamId) {
        return categoryApi.listByTeam(teamId);
    }

    @GetMapping("/{categoryId}")
    @Operation(summary = "Get a category by id")
    public CategoryDto get(@ActiveTeamId UUID teamId,
                           @PathVariable UUID categoryId) {
        return categoryApi.get(categoryId, teamId);
    }

    @PutMapping("/{categoryId}")
    @Operation(summary = "Update a category")
    public CategoryDto update(@ActiveTeamId UUID teamId,
                              @PathVariable UUID categoryId,
                              @Valid @RequestBody CategoryUpdateRequest req) {
        return categoryApi.update(categoryId, teamId, req);
    }

    @PatchMapping("/{categoryId}/rename")
    @Operation(summary = "Rename a category")
    public CategoryDto rename(@ActiveTeamId UUID teamId,
                              @PathVariable UUID categoryId,
                              @Valid @RequestBody CategoryRenameRequest req) {
        return categoryApi.rename(categoryId, teamId, req);
    }

    @DeleteMapping("/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a category")
    public void delete(@ActiveTeamId UUID teamId,
                       @PathVariable UUID categoryId,
                       @RequestParam(defaultValue = "false") boolean forceIfNoTransactions) {
        categoryApi.delete(categoryId, teamId, forceIfNoTransactions);
    }
}
