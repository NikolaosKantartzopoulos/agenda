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
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import gr.rtlan.schedule.shopping.validator.ShoppingRequestTeamIdContext;
import gr.rtlan.schedule.shopping.validator.ShoppingRequestTeamIdValidator;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingCategoryDisplayNameContext;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingCategoryDisplayNameValidator;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingItemDisplayNameContext;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingItemDisplayNameValidator;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingSubcategoryDisplayNameContext;
import gr.rtlan.schedule.shopping.validator.UniqueShoppingSubcategoryDisplayNameValidator;
import gr.rtlan.schedule.shopping.converter.context.CreateItemContext;
import gr.rtlan.schedule.shopping.converter.context.CreateSubcategoryContext;
import gr.rtlan.schedule.shopping.domain.ShoppingCategory;
import gr.rtlan.schedule.shopping.domain.ShoppingItem;
import gr.rtlan.schedule.shopping.domain.ShoppingSubcategory;
import gr.rtlan.schedule.shopping.mapper.ShoppingTreeMapper;
import gr.rtlan.schedule.shopping.repo.ShoppingCategoryRepository;
import gr.rtlan.schedule.shopping.repo.ShoppingItemRepository;
import gr.rtlan.schedule.shopping.repo.ShoppingSubcategoryRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShoppingCrudServiceImpl implements ShoppingCrudService {

    private final ShoppingCategoryRepository categoryRepo;
    private final ShoppingSubcategoryRepository subRepo;
    private final ShoppingItemRepository itemRepo;
    private final ConversionService conversionService;
    private final ShoppingRequestTeamIdValidator shoppingRequestTeamIdValidator;
    private final UniqueShoppingCategoryDisplayNameValidator uniqueShoppingCategoryDisplayNameValidator;
    private final UniqueShoppingSubcategoryDisplayNameValidator uniqueShoppingSubcategoryDisplayNameValidator;
    private final UniqueShoppingItemDisplayNameValidator uniqueShoppingItemDisplayNameValidator;

    @Override
    @Transactional
    public CategoryDto createCategory(UUID teamId, CreateCategoryRequest req) {
        shoppingRequestTeamIdValidator.validate(new ShoppingRequestTeamIdContext(teamId, req.teamId()));
        uniqueShoppingCategoryDisplayNameValidator.validate(
            new UniqueShoppingCategoryDisplayNameContext(teamId, req.displayName(), null)
        );

        var category = conversionService.convert(req, ShoppingCategory.class);
        category = categoryRepo.save(category);

        return new CategoryDto(category.getId(), category.getDisplayName());
    }

    @Override
    @Transactional
    public CategoryDto renameCategory(UUID teamId,
                                      UUID categoryId,
                                      RenameRequest req) {
        var category = categoryRepo.findByIdAndTeamId(categoryId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.CATEGORY_NOT_FOUND));

        if (!category.getDisplayName().equalsIgnoreCase(req.displayName())) {
            uniqueShoppingCategoryDisplayNameValidator.validate(
                new UniqueShoppingCategoryDisplayNameContext(teamId, req.displayName(), categoryId)
            );
        }

        category.setDisplayName(req.displayName().trim());
        category = categoryRepo.save(category);
        return new CategoryDto(category.getId(), category.getDisplayName());
    }

    @Override
    @Transactional
    public void deleteCategory(UUID teamId, UUID categoryId) {
        var category = categoryRepo.findByIdAndTeamId(categoryId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.CATEGORY_NOT_FOUND));
        categoryRepo.delete(category);
    }

    @Override
    @Transactional
    public SubcategoryDto createSubcategory(UUID teamId, CreateSubcategoryRequest req) {
        var category = categoryRepo.findByIdAndTeamId(req.categoryId(), teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.CATEGORY_NOT_FOUND));

        uniqueShoppingSubcategoryDisplayNameValidator.validate(
            new UniqueShoppingSubcategoryDisplayNameContext(category.getId(), req.displayName(), null)
        );

        var subcategory = conversionService.convert(new CreateSubcategoryContext(req, category), ShoppingSubcategory.class);
        subcategory = subRepo.save(subcategory);

        return new SubcategoryDto(subcategory.getId(), category.getId(), subcategory.getDisplayName());
    }

    @Override
    @Transactional
    public SubcategoryDto renameSubcategory(UUID teamId,
                                            UUID subcategoryId,
                                            RenameRequest req) {
        var subcategory = subRepo.findByIdAndCategory_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.SUBCATEGORY_NOT_FOUND));

        if (!subcategory.getDisplayName().equalsIgnoreCase(req.displayName())) {
            uniqueShoppingSubcategoryDisplayNameValidator.validate(
                new UniqueShoppingSubcategoryDisplayNameContext(
                    subcategory.getCategory().getId(), req.displayName(), subcategoryId
                )
            );
        }

        subcategory.setDisplayName(req.displayName().trim());
        subcategory = subRepo.save(subcategory);
        return new SubcategoryDto(subcategory.getId(), subcategory.getCategory().getId(), subcategory.getDisplayName());
    }

    @Override
    @Transactional
    public void deleteSubcategory(UUID teamId, UUID subcategoryId) {
        var subcategory = subRepo.findByIdAndCategory_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.SUBCATEGORY_NOT_FOUND));
        subRepo.delete(subcategory);
    }

    @Override
    @Transactional
    public ItemDto createItem(UUID teamId, CreateItemRequest req) {
        var subcategory = subRepo.findByIdAndCategory_TeamId(req.subcategoryId(), teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.SUBCATEGORY_NOT_FOUND));

        uniqueShoppingItemDisplayNameValidator.validate(
            new UniqueShoppingItemDisplayNameContext(subcategory.getId(), req.displayName(), null)
        );

        var item = conversionService.convert(new CreateItemContext(req, subcategory), ShoppingItem.class);
        item = itemRepo.save(item);
        return toDto(item);
    }

    @Override
    @Transactional
    public ItemDto updateItem(UUID teamId, UUID itemId, UpdateItemRequest req) {
        var item = itemRepo.findByIdAndSubcategory_Category_TeamId(itemId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.ITEM_NOT_FOUND));

        var targetSubcategory = subRepo.findByIdAndCategory_TeamId(req.subcategoryId(), teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.SUBCATEGORY_NOT_FOUND));

        boolean subcategoryChanged = !item.getSubcategory().getId().equals(targetSubcategory.getId());
        boolean nameChanged = !item.getDisplayName().equalsIgnoreCase(req.displayName());
        if (subcategoryChanged || nameChanged) {
            uniqueShoppingItemDisplayNameValidator.validate(
                new UniqueShoppingItemDisplayNameContext(targetSubcategory.getId(), req.displayName(), itemId)
            );
        }

        if (subcategoryChanged) {
            item.setSubcategory(targetSubcategory);
        }
        item.setDisplayName(req.displayName().trim());
        item.setEmoji(req.emoji());
        item = itemRepo.save(item);
        return toDto(item);
    }

    @Override
    @Transactional
    public ItemDto toggleItem(UUID teamId, UUID itemId) {
        var item = itemRepo.findByIdAndSubcategory_Category_TeamId(itemId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.ITEM_NOT_FOUND));

        item.setSelected(!item.isSelected());
        item.setTimesTouched(item.getTimesTouched() + 1);
        item = itemRepo.save(item);
        return toDto(item);
    }

    @Override
    @Transactional
    public void deleteItem(UUID teamId, UUID itemId) {
        var item = itemRepo.findByIdAndSubcategory_Category_TeamId(itemId, teamId)
            .orElseThrow(() -> ShoppingException.of(ShoppingErrorCode.ITEM_NOT_FOUND));
        itemRepo.delete(item);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryWithTreeDto> fetchAllForTeam(UUID teamId) {
        return ShoppingTreeMapper.toTreeDto(categoryRepo.fetchFullTreeForTeam(teamId));
    }

    private static ItemDto toDto(ShoppingItem item) {
        return new ItemDto(
            item.getId(),
            item.getSubcategory().getId(),
            item.getDisplayName(),
            item.getEmoji(),
            item.isSelected(),
            item.getTimesTouched()
        );
    }
}
