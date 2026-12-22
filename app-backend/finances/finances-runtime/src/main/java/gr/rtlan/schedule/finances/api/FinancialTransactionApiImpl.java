package gr.rtlan.schedule.finances.api;

import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.ongoing.OngoingPathsResponse;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionBulkDeleteResult;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkEditRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteResponse;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.service.FinancialTransactionBrowseService;
import gr.rtlan.schedule.finances.service.FinancialTransactionService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FinancialTransactionApiImpl implements FinancialTransactionApi {

    private final FinancialTransactionService financialTransactionService;
    private final FinancialTransactionBrowseService financialTransactionBrowseService;

    @Override
    public void deleteById(UUID teamId, UUID transactionId) {
        financialTransactionService.deleteById(teamId, transactionId);
    }

    @Override
    public List<FinancialTransactionDto> findLatestByKind(UUID teamId, TransactionFrequency transactionFrequency, int limit) {
        return financialTransactionService.findLatestByKind(teamId, transactionFrequency, limit);
    }

    @Override
    public FinancialTransactionDto createTransaction(UUID teamId,
                                                     CreateOngoingTransactionRequest req,
                                                     String actorUsername,
                                                     TransactionFrequency frequency) {
        return financialTransactionService.createTransaction(teamId, req, actorUsername, frequency);
    }

    @Override
    public List<FinancialTransactionDto> findByFilter(FinancialTransactionFilter filter) {
        return financialTransactionService.findByFilter(filter);
    }

    @Override
    public List<FinancialTransactionDto> searchByKind(UUID teamId, FinancialTransactionSearchRequest request) {
        return financialTransactionBrowseService.searchByKind(teamId, request);
    }

    @Override
    public FinancialTransactionDto updateTransaction(UUID teamId,
                                                     UUID txId,
                                                     UpdateOngoingTransactionRequest req,
                                                     TransactionFrequency frequency) {
        return financialTransactionService.updateTransaction(teamId, txId, req, frequency);
    }

    @Override
    public void bulkEdit(UUID teamId, TransactionsBulkEditRequest request) {
        financialTransactionService.bulkEdit(teamId, request);
    }

    @Override
    public FinancialTransactionBulkDeleteResult bulkDeleteByIds(UUID teamId, TransactionFrequency freq, List<UUID> ids) {
        return financialTransactionService.bulkDeleteByIds(teamId, freq, ids);
    }

    @Override
    public TransactionsBulkDeleteResponse bulkDeleteWithSummary(UUID teamId, String kindSlug, List<UUID> ids) {
        return financialTransactionBrowseService.bulkDeleteWithSummary(teamId, kindSlug, ids);
    }

    @Override
    public List<FinancialTransactionQuickPick> getTopOngoingPicksPastMonth(UUID teamId, int limit, ZoneId zone) {
        return financialTransactionService.getTopOngoingPicksPastMonth(teamId, limit, zone);
    }

    @Override
    public List<TransactionsTopPickResponse> topOngoingPicksPastMonth(UUID teamId, int limit, String tz) {
        return financialTransactionBrowseService.topOngoingPicksPastMonth(teamId, limit, tz);
    }

    @Override
    public OngoingPathsResponse getTransactionPaths(UUID teamId, TransactionFrequency frequency) {
        return financialTransactionService.getTransactionPaths(teamId, frequency);
    }
}
