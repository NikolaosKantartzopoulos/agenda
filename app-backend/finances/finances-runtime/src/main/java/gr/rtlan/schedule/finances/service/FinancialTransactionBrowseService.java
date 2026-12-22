package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteResponse;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;

import java.util.List;
import java.util.UUID;

public interface FinancialTransactionBrowseService {

    List<FinancialTransactionDto> searchByKind(UUID teamId, FinancialTransactionSearchRequest request);

    TransactionsBulkDeleteResponse bulkDeleteWithSummary(UUID teamId, String kindSlug, List<UUID> ids);

    List<TransactionsTopPickResponse> topOngoingPicksPastMonth(UUID teamId, int limit, String tz);
}
