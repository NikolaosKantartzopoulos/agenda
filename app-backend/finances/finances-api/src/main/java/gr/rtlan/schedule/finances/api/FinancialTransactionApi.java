package gr.rtlan.schedule.finances.api;

import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.ongoing.OngoingPathsResponse;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionBulkDeleteResult;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkEditRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteResponse;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;

import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

public interface FinancialTransactionApi {

    void deleteById(UUID teamId, UUID transactionId);

    List<FinancialTransactionDto> findLatestByKind(UUID teamId, TransactionFrequency transactionFrequency, int limit);

    FinancialTransactionDto createTransaction(
        UUID teamId,
        CreateOngoingTransactionRequest req,
        String actorUsername,
        TransactionFrequency frequency
    );

    List<FinancialTransactionDto> findByFilter(FinancialTransactionFilter filter);

    List<FinancialTransactionDto> searchByKind(UUID teamId, FinancialTransactionSearchRequest request);

    FinancialTransactionDto updateTransaction(
        UUID teamId,
        UUID txId,
        UpdateOngoingTransactionRequest req,
        TransactionFrequency frequency
    );

    void bulkEdit(UUID teamId, TransactionsBulkEditRequest request);

    FinancialTransactionBulkDeleteResult bulkDeleteByIds(UUID teamId, TransactionFrequency freq, List<UUID> ids);

    TransactionsBulkDeleteResponse bulkDeleteWithSummary(UUID teamId, String kindSlug, List<UUID> ids);

    List<FinancialTransactionQuickPick> getTopOngoingPicksPastMonth(UUID teamId, int limit, ZoneId zone);

    List<TransactionsTopPickResponse> topOngoingPicksPastMonth(UUID teamId, int limit, String tz);

    OngoingPathsResponse getTransactionPaths(UUID teamId, TransactionFrequency frequency);
}
