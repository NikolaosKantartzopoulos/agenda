package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.finances.cache.EvictFinancialTransactionCaches;
import gr.rtlan.schedule.finances.converter.context.CreateBudgetEntryContext;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.dto.BudgetEntryCreateRequest;
import gr.rtlan.schedule.finances.dto.BudgetEntryDto;
import gr.rtlan.schedule.finances.dto.BudgetEntryUpdateRequest;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import gr.rtlan.schedule.finances.support.FinancesDataIntegrityMapper;
import gr.rtlan.schedule.finances.validator.BudgetEntryAccessValidator;
import gr.rtlan.schedule.finances.validator.BudgetEntryAssigneeContext;
import gr.rtlan.schedule.finances.validator.BudgetEntryAssigneeValidator;
import gr.rtlan.schedule.finances.validator.BudgetEntryDeletableContext;
import gr.rtlan.schedule.finances.validator.BudgetEntryDeletableValidator;
import gr.rtlan.schedule.finances.validator.BudgetEntrySubcategoryFrequencyContext;
import gr.rtlan.schedule.finances.validator.BudgetEntrySubcategoryFrequencyValidator;
import gr.rtlan.schedule.finances.validator.UniqueBudgetEntryAssigneeContext;
import gr.rtlan.schedule.finances.validator.UniqueBudgetEntryAssigneeValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetEntryServiceImpl implements BudgetEntryService {

    private final BudgetEntryRepository budgetRepo;
    private final FinancialSubcategoryRepository subcatRepo;
    private final AgendaApplicationTeamRepository teamRepo;
    private final AgendaApplicationUserRepository userRepo;
    private final ConversionService conversionService;
    private final BudgetEntryAccessValidator budgetEntryAccessValidator;
    private final UniqueBudgetEntryAssigneeValidator uniqueBudgetEntryAssigneeValidator;
    private final BudgetEntryAssigneeValidator budgetEntryAssigneeValidator;
    private final BudgetEntrySubcategoryFrequencyValidator budgetEntrySubcategoryFrequencyValidator;
    private final BudgetEntryDeletableValidator budgetEntryDeletableValidator;

    @Transactional
    @EvictFinancialTransactionCaches
    @Override
    public BudgetEntryDto create(UUID teamId, BudgetEntryCreateRequest req) {
        LOG.debug("[BudgetEntry.create] teamId={} payload={}", teamId, req);

        AgendaApplicationTeam team = requireTeam(teamId);
        FinancialSubcategory subcategory = requireSubcategory(req.subcategoryId(), teamId);

        String resolvedUsername = resolveAndValidateAssignee(subcategory, req.username(), teamId, null);
        AgendaApplicationUser user = resolveUser(resolvedUsername);

        TransactionFrequency frequency = budgetEntrySubcategoryFrequencyValidator.resolveForCreate(
            teamId, subcategory.getId(), req.frequency()
        );

        BudgetEntry entity = conversionService.convert(
            new CreateBudgetEntryContext(team, subcategory, user, req.expectedAnnualAmount(), frequency, req.notes()),
            BudgetEntry.class);
        entity = budgetRepo.save(entity);

        LOG.info("[BudgetEntry.create] teamId={} budgetEntryId={} subcategoryId={} user={}",
            teamId, entity.getId(), subcategory.getId(), formatAssignee(resolvedUsername));

        return toDto(entity);
    }

    @Transactional
    @EvictFinancialTransactionCaches
    @Override
    public BudgetEntryDto update(UUID budgetEntryId, UUID teamId, BudgetEntryUpdateRequest req) {
        LOG.debug("[BudgetEntry.update] teamId={} budgetEntryId={} patch={}", teamId, budgetEntryId, req);

        BudgetEntry entity = budgetEntryAccessValidator.requireForTeam(budgetEntryId, teamId);
        FinancialSubcategory targetSubcategory = resolveSubcategoryOnUpdate(req, entity, teamId);

        String resolvedUsername = applyAssigneeOnUpdate(req, entity, targetSubcategory, teamId);
        TransactionFrequency validatedFrequency = validateFrequencyOnUpdate(
            budgetEntryId, teamId, req, entity, targetSubcategory
        );

        applyScalarUpdates(entity, req);
        applyFrequencyOnUpdate(teamId, entity, targetSubcategory, req, validatedFrequency);

        LOG.info("[BudgetEntry.update] teamId={} budgetEntryId={} subcategoryId={} user={}",
            teamId, budgetEntryId, targetSubcategory.getId(), formatAssignee(resolvedUsername));

        return toDto(entity);
    }

    @Transactional
    @EvictFinancialTransactionCaches
    @Override
    public void delete(UUID budgetEntryId, UUID teamId) {
        LOG.debug("[BudgetEntry.delete] teamId={} budgetEntryId={}", teamId, budgetEntryId);

        BudgetEntry entity = budgetEntryAccessValidator.requireForTeam(budgetEntryId, teamId);
        budgetEntryDeletableValidator.validate(new BudgetEntryDeletableContext(budgetEntryId, teamId));
        budgetRepo.delete(entity);

        LOG.info("[BudgetEntry.delete] teamId={} budgetEntryId={} deleted", teamId, budgetEntryId);
    }

    @Transactional(readOnly = true)
    @Override
    public BudgetEntryDto get(UUID budgetEntryId, UUID teamId) {
        LOG.debug("[BudgetEntry.get] teamId={} budgetEntryId={}", teamId, budgetEntryId);
        return toDto(budgetEntryAccessValidator.requireForTeam(budgetEntryId, teamId));
    }

    @Transactional(readOnly = true)
    @Override
    public List<BudgetEntryDto> listByTeam(UUID teamId) {
        LOG.debug("[BudgetEntry.listByTeam] teamId={}", teamId);

        return budgetRepo.findAllByTeam_TeamIdOrderBySubcategory_DisplayNameAsc(teamId)
            .stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    @EvictFinancialTransactionCaches
    @Override
    public void ensureBudgetEntriesForOwnedSubcategories(UUID teamId) {
        Set<String> existingOwnerEntries = loadSubcategoryUserPairKeys(teamId);
        subcatRepo.findOwnedWithTeamByTeamId(teamId)
            .forEach(sub -> ensureBudgetEntryForOwnedSubcategory(sub, existingOwnerEntries));
    }

    @Transactional
    @EvictFinancialTransactionCaches
    @Override
    public void createBudgetEntryForOwner(UUID teamId, UUID subcategoryId) {
        AgendaApplicationTeam team = requireTeam(teamId);
        FinancialSubcategory subcategory = requireSubcategory(subcategoryId, teamId);
        createBudgetEntryForOwnedSubcategory(team, subcategory);
    }

    private AgendaApplicationTeam requireTeam(UUID teamId) {
        return teamRepo.findById(teamId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.FINANCES_TEAM_NOT_FOUND)
                .withMeta(Map.of("teamId", teamId)));
    }

    private FinancialSubcategory requireSubcategory(UUID subcategoryId, UUID teamId) {
        return subcatRepo.findByIdAndTeam_TeamId(subcategoryId, teamId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.SUBCATEGORY_NOT_FOUND)
                .withMeta(Map.of("subcategoryId", subcategoryId, "teamId", teamId)));
    }

    private BudgetEntryDto toDto(BudgetEntry entity) {
        return conversionService.convert(entity, BudgetEntryDto.class);
    }

    private String resolveAndValidateAssignee(
        FinancialSubcategory subcategory,
        String requestedUsername,
        UUID teamId,
        UUID excludeEntryId
    ) {
        String resolvedUsername = budgetEntryAssigneeValidator.resolveRequiredUsername(
            new BudgetEntryAssigneeContext(subcategory, requestedUsername)
        );
        uniqueBudgetEntryAssigneeValidator.validate(
            new UniqueBudgetEntryAssigneeContext(teamId, subcategory.getId(), resolvedUsername, excludeEntryId)
        );
        return resolvedUsername;
    }

    private String applyAssigneeOnUpdate(
        BudgetEntryUpdateRequest req,
        BudgetEntry entity,
        FinancialSubcategory targetSubcategory,
        UUID teamId
    ) {
        String currentUsername = entity.getUser() != null ? entity.getUser().getUsername() : null;
        String requestedUsername = req.username() != null
            ? (req.username().isBlank() ? null : req.username().trim())
            : currentUsername;

        String resolvedUsername = resolveAndValidateAssignee(
            targetSubcategory, requestedUsername, teamId, entity.getId()
        );
        entity.setUser(resolveUser(resolvedUsername));
        return resolvedUsername;
    }

    private FinancialSubcategory resolveSubcategoryOnUpdate(
        BudgetEntryUpdateRequest req,
        BudgetEntry entity,
        UUID teamId
    ) {
        FinancialSubcategory currentSubcategory = entity.getSubcategory();
        UUID requestedSubcategoryId = req.subcategoryId();

        if (requestedSubcategoryId == null || requestedSubcategoryId.equals(currentSubcategory.getId())) {
            return currentSubcategory;
        }

        FinancialSubcategory subcategory = requireSubcategory(requestedSubcategoryId, teamId);
        entity.setSubcategory(subcategory);
        return subcategory;
    }

    private TransactionFrequency validateFrequencyOnUpdate(
        UUID budgetEntryId,
        UUID teamId,
        BudgetEntryUpdateRequest req,
        BudgetEntry entity,
        FinancialSubcategory targetSubcategory
    ) {
        TransactionFrequency frequency = req.frequency() != null ? req.frequency() : entity.getFrequency();
        budgetEntrySubcategoryFrequencyValidator.validate(
            new BudgetEntrySubcategoryFrequencyContext(teamId, targetSubcategory.getId(), frequency, budgetEntryId)
        );
        return frequency;
    }

    private void applyScalarUpdates(BudgetEntry entity, BudgetEntryUpdateRequest req) {
        if (req.expectedAnnualAmount() != null) {
            entity.setExpectedAnnualAmount(req.expectedAnnualAmount());
        }
        if (req.notes() != null) {
            entity.setNotes(req.notes());
        }
    }

    private void applyFrequencyOnUpdate(
        UUID teamId,
        BudgetEntry entity,
        FinancialSubcategory targetSubcategory,
        BudgetEntryUpdateRequest req,
        TransactionFrequency validatedFrequency
    ) {
        if (req.frequency() != null) {
            syncFrequencyAcrossSubcategory(teamId, targetSubcategory, req.frequency());
        } else {
            entity.setFrequency(validatedFrequency);
        }
    }

    private void syncFrequencyAcrossSubcategory(
        UUID teamId,
        FinancialSubcategory subcategory,
        TransactionFrequency frequency
    ) {
        budgetRepo.findAllByTeam_TeamIdAndSubcategory_IdOrderByUser_UsernameAsc(teamId, subcategory.getId())
            .forEach(entry -> entry.setFrequency(frequency));
    }

    private AgendaApplicationUser resolveUser(String usernameOrNull) {
        if (usernameOrNull == null) {
            return null;
        }
        return userRepo.findByUsername(usernameOrNull)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.BUDGET_ENTRY_ASSIGNEE_NOT_FOUND)
                .withFields(Map.of("username", "Assignee not found")));
    }

    private void createBudgetEntryForOwnedSubcategory(
        AgendaApplicationTeam team,
        FinancialSubcategory subcategory
    ) {
        AgendaApplicationUser owner = subcategory.getOwner();
        if (owner == null) {
            return;
        }

        UUID teamId = team.getTeamId();
        UUID subcategoryId = subcategory.getId();

        uniqueBudgetEntryAssigneeValidator.validate(
            new UniqueBudgetEntryAssigneeContext(teamId, subcategoryId, owner.getUsername(), null)
        );
        TransactionFrequency frequency = budgetEntrySubcategoryFrequencyValidator.resolveForCreate(
            teamId, subcategoryId, TransactionFrequency.ONGOING
        );

        BudgetEntry entry = conversionService.convert(
            new CreateBudgetEntryContext(team, subcategory, owner, BigDecimal.ZERO, frequency, null),
            BudgetEntry.class);
        try {
            entry = budgetRepo.save(entry);
        } catch (DataIntegrityViolationException ex) {
            if (FinancesDataIntegrityMapper.isBudgetEntryDuplicate(ex)) {
                LOG.debug(
                    "createBudgetEntryForOwner: budget entry already exists subcategoryId={} owner={}",
                    subcategoryId,
                    owner.getUsername()
                );
                return;
            }
            throw FinancesDataIntegrityMapper.toFinancesException(ex);
        }
        LOG.info(
            "createBudgetEntryForOwner: auto budget entry id={} subcategoryId={} owner={}",
            entry.getId(),
            subcategoryId,
            owner.getUsername()
        );
    }

    private Set<String> loadSubcategoryUserPairKeys(UUID teamId) {
        return budgetRepo.findSubcategoryUserPairsByTeam(teamId).stream()
            .map(pair -> pairKey(pair.getSubcategoryId(), pair.getUsername()))
            .collect(Collectors.toSet());
    }

    private void ensureBudgetEntryForOwnedSubcategory(
        FinancialSubcategory subcategory,
        Set<String> existingOwnerEntries
    ) {
        AgendaApplicationUser owner = subcategory.getOwner();
        if (owner == null) {
            return;
        }

        if (existingOwnerEntries.contains(pairKey(subcategory.getId(), owner.getUsername()))) {
            return;
        }

        try {
            createBudgetEntryForOwnedSubcategory(subcategory.getTeam(), subcategory);
        } catch (FinancesException ex) {
            if (ex.getError() == FinancesApplicationError.BUDGET_ENTRY_DUPLICATE) {
                LOG.debug(
                    "ensureBudgetEntries: budget entry already exists subcategoryId={} owner={}",
                    subcategory.getId(),
                    owner.getUsername()
                );
                return;
            }
            throw ex;
        }
    }

    private static String pairKey(UUID subcategoryId, String username) {
        return subcategoryId + "|" + username;
    }

    private static String formatAssignee(String usernameOrNull) {
        return usernameOrNull != null ? usernameOrNull : "COMMON";
    }
}
