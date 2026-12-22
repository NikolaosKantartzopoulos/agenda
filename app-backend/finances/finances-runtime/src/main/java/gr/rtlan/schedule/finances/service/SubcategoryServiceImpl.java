package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.finances.cache.EvictFinancialTransactionCaches;
import gr.rtlan.schedule.finances.dto.*;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.mapper.SubcategoryMapper;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import gr.rtlan.schedule.finances.converter.context.CreateFinancialSubcategoryContext;
import gr.rtlan.schedule.finances.validator.SubcategoryDeletableContext;
import gr.rtlan.schedule.finances.validator.SubcategoryDeletableValidator;
import gr.rtlan.schedule.finances.validator.UniqueSubcategoryDisplayNameContext;
import gr.rtlan.schedule.finances.validator.UniqueSubcategoryDisplayNameValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubcategoryServiceImpl implements SubcategoryService {

    private final FinancialSubcategoryRepository subcategoryRepo;
    private final FinancialCategoryRepository categoryRepo;
    private final AgendaApplicationTeamRepository teamRepo;
    private final AgendaApplicationUserRepository userRepo;
    private final BudgetEntryRepository budgetEntryRepo;
    private final BudgetEntryService budgetEntryService;
    private final ConversionService conversionService;
    private final UniqueSubcategoryDisplayNameValidator uniqueSubcategoryDisplayNameValidator;
    private final SubcategoryDeletableValidator subcategoryDeletableValidator;

    @Transactional
    @EvictFinancialTransactionCaches
    public SubcategoryDto create(UUID teamId, UUID categoryId, SubcategoryCreateRequest req) {
        LOG.debug("Subcategory.create(teamId={}, categoryId={}, req={})", teamId, categoryId, req);

        AgendaApplicationTeam team = teamRepo.findById(teamId)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.create: team not found teamId={}", teamId);
                return FinancesException.of(FinancesApplicationError.FINANCES_TEAM_NOT_FOUND);
            });

        FinancialCategory category = categoryRepo.findByIdAndTeam_TeamId(categoryId, teamId)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.create: category not found categoryId={} teamId={}", categoryId, teamId);
                return FinancesException.of(FinancesApplicationError.CATEGORY_NOT_FOUND)
                    .withMeta(Map.of("categoryId", categoryId, "teamId", teamId));
            });

        uniqueSubcategoryDisplayNameValidator.validate(
            new UniqueSubcategoryDisplayNameContext(categoryId, req.displayName(), null)
        );

        FinancialSubcategory entity = conversionService.convert(
            new CreateFinancialSubcategoryContext(team, category, req, resolveOwner(req.ownerUsername())),
            FinancialSubcategory.class);
        entity = subcategoryRepo.save(entity);

        if (entity.getOwner() != null) {
            budgetEntryService.createBudgetEntryForOwner(teamId, entity.getId());
        }

        LOG.info("Subcategory.create: created id={} teamId={} categoryId={} name='{}'",
            entity.getId(), teamId, categoryId, entity.getDisplayName());

        return SubcategoryMapper.toDto(entity);
    }

    @Transactional
    @EvictFinancialTransactionCaches
    public SubcategoryDto update(UUID subcategoryId, UUID teamId, SubcategoryUpdateRequest req) {
        LOG.debug("Subcategory.update(subcategoryId={}, teamId={}, req={})", subcategoryId, teamId, req);

        FinancialSubcategory entity = subcategoryRepo.findByIdAndTeam_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.update: not found subId={} teamId={}", subcategoryId, teamId);
                return FinancesException.of(FinancesApplicationError.SUBCATEGORY_NOT_FOUND)
                    .withMeta(Map.of("subcategoryId", subcategoryId, "teamId", teamId));
            });

        if (req.displayName() != null) {
            String newName = req.displayName().trim();
            if (!newName.equalsIgnoreCase(entity.getDisplayName())) {
                uniqueSubcategoryDisplayNameValidator.validate(
                    new UniqueSubcategoryDisplayNameContext(entity.getCategory().getId(), newName, subcategoryId)
                );
            }
            entity.setDisplayName(newName);
        }

        if (req.hexColor() != null) {
            entity.setHexColor(normalizeHex(req.hexColor()));
        }

        LOG.info("Subcategory.update: updated subId={} teamId={}", subcategoryId, teamId);
        return SubcategoryMapper.toDto(entity);
    }

    @Transactional
    public SubcategoryDto rename(UUID subcategoryId, UUID teamId, SubcategoryRenameRequest req) {
        LOG.debug("Subcategory.rename(subcategoryId={}, teamId={}, req={})", subcategoryId, teamId, req);

        FinancialSubcategory entity = subcategoryRepo.findByIdAndTeam_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.rename: not found subId={} teamId={}", subcategoryId, teamId);
                return FinancesException.of(FinancesApplicationError.SUBCATEGORY_NOT_FOUND)
                    .withMeta(Map.of("subcategoryId", subcategoryId, "teamId", teamId));
            });

        String newName = req.displayName().trim();
        uniqueSubcategoryDisplayNameValidator.validate(
            new UniqueSubcategoryDisplayNameContext(entity.getCategory().getId(), newName, subcategoryId)
        );

        entity.setDisplayName(newName);
        LOG.info("Subcategory.rename: renamed subId={} to '{}'", subcategoryId, newName);
        return SubcategoryMapper.toDto(entity);
    }

    @Transactional
    @EvictFinancialTransactionCaches
    public void delete(UUID subcategoryId, UUID teamId, boolean forceIfNoTransactions) {
        LOG.debug("Subcategory.delete(subcategoryId={}, teamId={}, forceIfNoTx={})", subcategoryId, teamId, forceIfNoTransactions);

        FinancialSubcategory entity = subcategoryRepo.findByIdAndTeam_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.delete: not found subId={} teamId={}", subcategoryId, teamId);
                return FinancesException.of(FinancesApplicationError.SUBCATEGORY_NOT_FOUND)
                    .withMeta(Map.of("subcategoryId", subcategoryId, "teamId", teamId));
            });

        // delete budget entries first
        budgetEntryRepo.findIdsBySubcategory(subcategoryId)
            .forEach(entryId -> budgetEntryService.delete(entryId, teamId));

        subcategoryDeletableValidator.validate(new SubcategoryDeletableContext(subcategoryId, teamId));

        subcategoryRepo.delete(entity);
        LOG.info("Subcategory.delete: deleted subId={} teamId={}", subcategoryId, teamId);
    }

    @Transactional(readOnly = true)
    public SubcategoryDto get(UUID subcategoryId, UUID teamId) {
        LOG.debug("Subcategory.get(subcategoryId={}, teamId={})", subcategoryId, teamId);
        return subcategoryRepo.findByIdAndTeam_TeamId(subcategoryId, teamId)
            .map(SubcategoryMapper::toDto)
            .orElseThrow(() -> {
                LOG.debug("Subcategory.get: not found subId={} teamId={}", subcategoryId, teamId);
                return FinancesException.of(FinancesApplicationError.SUBCATEGORY_NOT_FOUND)
                    .withMeta(Map.of("subcategoryId", subcategoryId, "teamId", teamId));
            });
    }

    @Transactional(readOnly = true)
    public List<SubcategoryDto> listByCategory(UUID categoryId, UUID teamId) {
        LOG.debug("Subcategory.listByCategory(categoryId={}, teamId={})", categoryId, teamId);
        return subcategoryRepo.findAllByCategory_IdAndTeam_TeamIdOrderByDisplayNameAsc(categoryId, teamId)
            .stream().map(SubcategoryMapper::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<SubcategoryDto> listByTeam(UUID teamId) {
        return subcategoryRepo.findAllByTeam_TeamIdOrderByCategory_DisplayNameAscDisplayNameAsc(teamId)
            .stream()
            .map(SubcategoryMapper::toDto)
            .toList();
    }

    // helpers
    private static String normalizeHex(String hex) {
        if (hex == null || hex.isBlank()) return null;
        return hex.startsWith("#") ? hex : "#" + hex;
    }

    private AgendaApplicationUser resolveOwner(String ownerUsername) {
        if (ownerUsername == null || ownerUsername.isBlank()) {
            return null;
        }
        return userRepo.findByUsername(ownerUsername.trim())
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.VALIDATION_MISSING_REQUIRED_FIELD)
                .withMeta(Map.of("field", "ownerUsername", "reason", "user_not_found")));
    }

    public List<SubcategoryDto> listForCategories(UUID teamId, List<UUID> categoryIds) {
        return subcategoryRepo.findAllByTeam_TeamIdAndCategory_IdIn(teamId, categoryIds)
            .stream().map(SubcategoryMapper::toDto).toList();
    }
}
