package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.finances.cache.EvictFinancialTransactionCaches;
import gr.rtlan.schedule.finances.dto.*;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository;
import jakarta.transaction.Transactional;
import gr.rtlan.schedule.finances.converter.context.CreateFinancialCategoryContext;
import gr.rtlan.schedule.finances.validator.CategoryDeletableContext;
import gr.rtlan.schedule.finances.validator.CategoryDeletableValidator;
import gr.rtlan.schedule.finances.validator.UniqueCategoryDisplayNameContext;
import gr.rtlan.schedule.finances.validator.UniqueCategoryDisplayNameValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryServiceImpl implements CategoryService {

    private final FinancialCategoryRepository categoryRepo;
    private final AgendaApplicationTeamRepository teamRepo;
    private final ConversionService conversionService;
    private final UniqueCategoryDisplayNameValidator uniqueCategoryDisplayNameValidator;
    private final CategoryDeletableValidator categoryDeletableValidator;

    @Transactional
    @EvictFinancialTransactionCaches
    public CategoryDto create(UUID teamId, CategoryCreateRequest req) {
        LOG.info("Category.create called teamId={} payload={}", teamId, safe(req));

        AgendaApplicationTeam team = teamRepo.findById(teamId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.TEAM_ID_INVALID, "Team not found"));

        uniqueCategoryDisplayNameValidator.validate(
            new UniqueCategoryDisplayNameContext(teamId, req.displayName(), null)
        );

        FinancialCategory entity = conversionService.convert(
            new CreateFinancialCategoryContext(team, req), FinancialCategory.class);
        entity = categoryRepo.save(entity);
        CategoryDto dto = conversionService.convert(entity, CategoryDto.class);
        LOG.info("Category.create ok teamId={} categoryId={} name='{}'", teamId, entity.getId(), entity.getDisplayName());
        return dto;
    }

    @Transactional
    @EvictFinancialTransactionCaches
    public CategoryDto update(UUID categoryId, UUID teamId, CategoryUpdateRequest req) {
        LOG.info("Category.update called teamId={} categoryId={} patch={}", teamId, categoryId, safe(req));

        FinancialCategory entity = categoryRepo.findByIdAndTeam_TeamId(categoryId, teamId)
            .orElseThrow(() -> notFound(teamId, categoryId));

        applyDisplayNameIfPresent(entity, teamId, categoryId, req.displayName());

        if (req.hexColor() != null) {
            entity.setHexColor(normalizeHex(req.hexColor()));
        }

        return conversionService.convert(entity, CategoryDto.class);
    }

    @Transactional
    public CategoryDto rename(UUID categoryId, UUID teamId, CategoryRenameRequest req) {
        LOG.info("Category.rename called teamId={} categoryId={} payload={}", teamId, categoryId, safe(req));
        String newName = req.displayName().trim();

        FinancialCategory entity = categoryRepo.findByIdAndTeam_TeamId(categoryId, teamId)
            .orElseThrow(() -> notFound(teamId, categoryId));

        uniqueCategoryDisplayNameValidator.validate(
            new UniqueCategoryDisplayNameContext(teamId, newName, categoryId)
        );

        entity.setDisplayName(newName);
        CategoryDto dto = conversionService.convert(entity, CategoryDto.class);
        LOG.info("Category.rename ok teamId={} categoryId={} newName='{}'", teamId, categoryId, newName);
        return dto;
    }

    @Transactional
    @EvictFinancialTransactionCaches
    public void delete(UUID categoryId, UUID teamId, boolean forceIfNoTransactions) {
        LOG.warn("Category.delete called teamId={} categoryId={} forceIfNoTransactions={}",
            teamId, categoryId, forceIfNoTransactions);

        FinancialCategory entity = categoryRepo.findByIdAndTeam_TeamId(categoryId, teamId)
            .orElseThrow(() -> notFound(teamId, categoryId));

        categoryDeletableValidator.validate(new CategoryDeletableContext(categoryId, teamId));

        categoryRepo.delete(entity);
        LOG.warn("Category.delete ok teamId={} categoryId={}", teamId, categoryId);
    }

    @Transactional(Transactional.TxType.SUPPORTS)
    public CategoryDto get(UUID categoryId, UUID teamId) {
        LOG.debug("Category.get called teamId={} categoryId={}", teamId, categoryId);
        return categoryRepo.findByIdAndTeam_TeamId(categoryId, teamId)
            .map(entity -> conversionService.convert(entity, CategoryDto.class))
            .orElseThrow(() -> notFound(teamId, categoryId));
    }

    @Transactional(Transactional.TxType.SUPPORTS)
    public List<CategoryDto> listByTeam(UUID teamId) {
        LOG.debug("Category.listByTeam called teamId={}", teamId);
        List<CategoryDto> list = categoryRepo.findAllByTeam_TeamIdOrderByDisplayNameAsc(teamId)
            .stream().map(entity -> conversionService.convert(entity, CategoryDto.class)).toList();
        LOG.debug("Category.listByTeam ok teamId={} count={}", teamId, list.size());
        return list;
    }


    // helpers
    private void applyDisplayNameIfPresent(
        FinancialCategory entity, UUID teamId, UUID categoryId, String displayName
    ) {
        if (displayName == null) {
            return;
        }
        String newName = displayName.trim();
        if (!newName.equalsIgnoreCase(entity.getDisplayName())) {
            uniqueCategoryDisplayNameValidator.validate(
                new UniqueCategoryDisplayNameContext(teamId, newName, categoryId)
            );
        }
        entity.setDisplayName(newName);
    }

    private static String normalizeHex(String hex) {
        if (hex == null || hex.isBlank()) return null;
        return hex.startsWith("#") ? hex : "#" + hex;
    }

    private static FinancesException notFound(UUID teamId, UUID categoryId) {
        return FinancesException.of(
            FinancesApplicationError.CATEGORY_NOT_FOUND,
            "Category not found for team"
        ).withMeta(java.util.Map.of(
            "teamId", teamId != null ? teamId.toString() : null,
            "categoryId", categoryId != null ? categoryId.toString() : null
        ));
    }

    private static Object safe(Object value) { return value; }
}
