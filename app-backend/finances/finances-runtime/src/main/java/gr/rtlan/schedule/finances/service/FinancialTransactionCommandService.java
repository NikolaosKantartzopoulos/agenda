package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.finances.cache.EvictFinancialTransactionCaches;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionBulkDeleteResult;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkEditRequest;
import gr.rtlan.schedule.finances.converter.context.CreateFinancialTransactionContext;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.mapper.FinancialTransactionMapper;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import gr.rtlan.schedule.finances.validator.TransactionBudgetEntryContext;
import gr.rtlan.schedule.finances.validator.TransactionBudgetEntryValidator;
import gr.rtlan.schedule.finances.validator.TransactionTeamScopeContext;
import gr.rtlan.schedule.finances.validator.TransactionTeamScopeValidator;
import jakarta.validation.constraints.NotEmpty;
import java.math.RoundingMode;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialTransactionCommandService {

    private final FinancialTransactionRepository txRepo;
    private final AgendaApplicationTeamRepository teamRepo;
    private final AgendaApplicationUserRepository userRepo;
    private final ConversionService conversionService;
    private final TransactionBudgetEntryValidator transactionBudgetEntryValidator;
    private final TransactionTeamScopeValidator transactionTeamScopeValidator;

    @EvictFinancialTransactionCaches
    @Transactional
    public void deleteById(UUID teamId, UUID transactionId) {
        FinancialTransaction tx = txRepo.findById(transactionId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.TRANSACTION_NOT_FOUND));
        transactionTeamScopeValidator.validate(
            new TransactionTeamScopeContext(teamId, tx.getTeam().getTeamId())
        );
        txRepo.delete(tx);
    }

    @EvictFinancialTransactionCaches
    @Transactional
    public FinancialTransactionDto createTransaction(
        UUID teamId,
        CreateOngoingTransactionRequest req,
        String actorUsername,
        TransactionFrequency frequency
    ) {
        BudgetEntry be = transactionBudgetEntryValidator.resolve(
            new TransactionBudgetEntryContext(teamId, req.prototypeBudgetEntryId(), frequency)
        );
        AgendaApplicationTeam team = teamRepo.findById(teamId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.FINANCES_TEAM_NOT_FOUND));

        AgendaApplicationUser actor = resolveActor(actorUsername);
        var when = FinancialTransactionDateParser.parseDateOrNow(req.transactionDate());

        FinancialTransaction tx = conversionService.convert(
            new CreateFinancialTransactionContext(team, be, actor, req, when), FinancialTransaction.class);
        reassertLinkedBudgetEntry(tx, teamId, frequency);
        tx = txRepo.save(tx);
        // LOG.info(
        //     "TX_LATEST create teamId={} txId={} frequency={} transactionDate={} updatedAt={} createdAt={} budgetEntryId={}",
        //     teamId,
        //     tx.getId(),
        //     frequency,
        //     tx.getTransactionDate(),
        //     tx.getUpdatedAt(),
        //     tx.getCreatedAt(),
        //     tx.getBudgetEntry() != null ? tx.getBudgetEntry().getId() : null
        // );
        return FinancialTransactionMapper.toDto(tx);
    }

    @EvictFinancialTransactionCaches
    @Transactional
    public FinancialTransactionDto updateTransaction(
        UUID teamId,
        UUID txId,
        UpdateOngoingTransactionRequest req,
        TransactionFrequency frequency
    ) {
        FinancialTransaction tx = txRepo.findById(txId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.TRANSACTION_NOT_FOUND));
        transactionTeamScopeValidator.validate(
            new TransactionTeamScopeContext(teamId, tx.getTeam().getTeamId())
        );

        BudgetEntry destination = resolveDestination(teamId, req, frequency);
        applyChanges(tx, req, destination);
        reassertLinkedBudgetEntry(tx, teamId, frequency);
        return FinancialTransactionMapper.toDto(txRepo.save(tx));
    }

    @EvictFinancialTransactionCaches
    @Transactional
    public void bulkEdit(UUID teamId, TransactionsBulkEditRequest request) {
        List<FinancialTransaction> transactions = txRepo.findAllById(request.ids());
        if (transactions.size() != request.ids().size()) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_NOT_FOUND);
        }

        for (FinancialTransaction tx : transactions) {
            transactionTeamScopeValidator.validate(
                new TransactionTeamScopeContext(teamId, tx.getTeam().getTeamId())
            );
        }

        var changes = request.changes();
        BudgetEntry destination = resolveDestination(teamId, changes, request.destinationFrequency());
        for (FinancialTransaction tx : transactions) {
            applyChanges(tx, changes, destination);
        }
    }

    private BudgetEntry resolveDestination(UUID teamId, UpdateOngoingTransactionRequest req, TransactionFrequency frequency) {
        if (req.prototypeBudgetEntryId() == null || req.prototypeBudgetEntryId().isBlank()) {
            return null;
        }
        if (frequency == null) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_FREQUENCY_UNKNOWN);
        }
        return transactionBudgetEntryValidator.resolve(
            new TransactionBudgetEntryContext(teamId, req.prototypeBudgetEntryId(), frequency)
        );
    }

    private void applyChanges(FinancialTransaction tx, UpdateOngoingTransactionRequest req, BudgetEntry destination) {
        if (destination != null) {
            tx.setBudgetEntry(destination);
            tx.setSubcategory(destination.getSubcategory());
            tx.setType(destination.getSubcategory().getCategory().getTransactionType());
        }

        if (req.amount() != null) {
            tx.setAmount(req.amount().setScale(2, RoundingMode.HALF_UP));
        }

        if (req.transactionDate() != null && !req.transactionDate().isBlank()) {
            tx.setTransactionDate(FinancialTransactionDateParser.parseDateOrNow(req.transactionDate()));
        }

        if (req.note() != null) {
            tx.setNote(FinancialTransactionDateParser.trimToNull(req.note()));
        }
    }

    @EvictFinancialTransactionCaches
    @Transactional
    public FinancialTransactionBulkDeleteResult bulkDeleteByIds(UUID teamId, TransactionFrequency freq, @NotEmpty List<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return new FinancialTransactionBulkDeleteResult(List.of(), List.of());
        }

        LOG.info("Attempting bulk delete for teamId={}, freq={}, ids={}", teamId, freq, ids);

        List<UUID> eligibleBefore = txRepo.findDeletableIds(teamId, freq, ids);
        int deletedRows = txRepo.bulkDeleteByTeamAndFreqAndIdIn(teamId, freq, ids);
        Set<UUID> stillEligible = new HashSet<>(txRepo.findDeletableIds(teamId, freq, ids));

        List<UUID> deletedIds = eligibleBefore.stream()
            .filter(id -> !stillEligible.contains(id))
            .toList();
        List<UUID> failed = ids.stream()
            .filter(id -> !deletedIds.contains(id))
            .toList();

        LOG.info(
            "Bulk delete done: requested={}, eligible={}, deletedRows={}, deletedIds={}, failed={}",
            ids.size(), eligibleBefore.size(), deletedRows, deletedIds.size(), failed.size()
        );
        return new FinancialTransactionBulkDeleteResult(deletedIds, failed);
    }

    private void reassertLinkedBudgetEntry(
        FinancialTransaction tx,
        UUID teamId,
        TransactionFrequency frequency
    ) {
        transactionBudgetEntryValidator.reassertStillValid(tx.getBudgetEntry().getId(), teamId, frequency);
    }

    private AgendaApplicationUser resolveActor(String actorUsername) {
        if (actorUsername == null || actorUsername.isBlank()) {
            return null;
        }
        return userRepo.findById(actorUsername).orElse(null);
    }
}
