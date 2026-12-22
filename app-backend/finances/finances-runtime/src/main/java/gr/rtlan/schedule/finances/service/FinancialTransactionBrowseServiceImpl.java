package gr.rtlan.schedule.finances.service;

import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;

import gr.rtlan.schedule.finances.converter.context.FinancialTransactionBrowseContext;
import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteResponse;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FinancialTransactionBrowseServiceImpl implements FinancialTransactionBrowseService {

    private final FinancialTransactionQueryService queryService;
    private final FinancialTransactionCommandService commandService;
    private final ConversionService conversionService;

    @Override
    public List<FinancialTransactionDto> searchByKind(UUID teamId, FinancialTransactionSearchRequest request) {
        FinancialTransactionFilter filter = conversionService.convert(
            FinancialTransactionBrowseContext.from(teamId, request), FinancialTransactionFilter.class);
        return queryService.findByFilter(filter);
    }

    @Override
    public TransactionsBulkDeleteResponse bulkDeleteWithSummary(UUID teamId, String kindSlug, List<UUID> ids) {
        TransactionFrequency freq = TransactionFrequency.fromSlug(kindSlug);
        var result = commandService.bulkDeleteByIds(teamId, freq, ids);
        return new TransactionsBulkDeleteResponse(ids.size(), result.deletedIds().size(), result.failedIds());
    }

    @Override
    public List<TransactionsTopPickResponse> topOngoingPicksPastMonth(UUID teamId, int limit, String tz) {
        ZoneId zone = tz != null ? ZoneId.of(tz) : ZoneId.systemDefault();
        return queryService.getTopOngoingPicksPastMonth(teamId, limit, zone).stream()
            .map(pick -> conversionService.convert(pick, TransactionsTopPickResponse.class))
            .toList();
    }
}
