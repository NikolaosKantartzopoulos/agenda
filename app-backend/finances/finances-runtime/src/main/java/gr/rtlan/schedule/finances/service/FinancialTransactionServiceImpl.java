package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionBulkDeleteResult;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkEditRequest;
import gr.rtlan.schedule.finances.dto.ongoing.OngoingPathsResponse;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FinancialTransactionServiceImpl implements FinancialTransactionService {

    private final FinancialTransactionQueryService queryService;
    private final FinancialTransactionCommandService commandService;
    private final OngoingPathsService ongoingPathsService;

    @Override
    public void deleteById(UUID teamId, UUID transactionId) {
        commandService.deleteById(teamId, transactionId);
    }

    @Override
    public List<FinancialTransactionDto> findLatestByKind(
        UUID teamId,
        TransactionFrequency transactionFrequency,
        int limit
    ) {
        return queryService.findLatestByKind(teamId, transactionFrequency, limit);
    }

    @Override
    public FinancialTransactionDto createTransaction(
        UUID teamId,
        CreateOngoingTransactionRequest req,
        String actorUsername,
        TransactionFrequency frequency
    ) {
        return commandService.createTransaction(teamId, req, actorUsername, frequency);
    }

    @Override
    public List<FinancialTransactionDto> findByFilter(FinancialTransactionFilter filter) {
        return queryService.findByFilter(filter);
    }

    @Override
    public FinancialTransactionDto updateTransaction(
        UUID teamId,
        UUID txId,
        UpdateOngoingTransactionRequest req,
        TransactionFrequency frequency
    ) {
        return commandService.updateTransaction(teamId, txId, req, frequency);
    }

    @Override
    public void bulkEdit(UUID teamId, TransactionsBulkEditRequest request) {
        commandService.bulkEdit(teamId, request);
    }

    @Override
    public FinancialTransactionBulkDeleteResult bulkDeleteByIds(UUID teamId, TransactionFrequency freq, List<UUID> ids) {
        return commandService.bulkDeleteByIds(teamId, freq, ids);
    }

    @Override
    public List<FinancialTransactionQuickPick> getTopOngoingPicksPastMonth(UUID teamId, int limit, ZoneId zone) {
        return queryService.getTopOngoingPicksPastMonth(teamId, limit, zone);
    }

    @Override
    public OngoingPathsResponse getTransactionPaths(UUID teamId, TransactionFrequency frequency) {
        return ongoingPathsService.build(teamId, frequency);
    }
}
