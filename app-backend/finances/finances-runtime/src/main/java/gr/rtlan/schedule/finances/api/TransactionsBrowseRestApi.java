package gr.rtlan.schedule.finances.api;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.ongoing.OngoingPathsResponse;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteRequest;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkDeleteResponse;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/finances/transactions")
@RequiredArgsConstructor
@Tag(name = "Finances · Transaction Browse")
public class TransactionsBrowseRestApi {

    private final FinancialTransactionApi financialTransactionApi;

    @PostMapping("/{kind:ongoing|one-off|per-year}/bulk-delete")
    @Operation(summary = "Bulk delete transactions by kind and ids")
    public TransactionsBulkDeleteResponse bulkDeleteByIds(
        @ActiveTeamId UUID teamId,
        @PathVariable String kind,
        @Valid @RequestBody TransactionsBulkDeleteRequest request
    ) {
        return financialTransactionApi.bulkDeleteWithSummary(teamId, kind, request.ids());
    }

    @GetMapping("/ongoing/latest")
    @Operation(summary = "Get latest ongoing transactions")
    public List<FinancialTransactionDto> latestOngoing(
        @ActiveTeamId UUID teamId,
        @RequestParam(defaultValue = "5") int limit
    ) {
        return financialTransactionApi.findLatestByKind(teamId, TransactionFrequency.ONGOING, limit);
    }

    @GetMapping("/{pathsKind:ongoing|per-year|one-off}-paths")
    @Operation(summary = "Get transaction path options by kind")
    public OngoingPathsResponse paths(
        @ActiveTeamId UUID teamId,
        @PathVariable String pathsKind
    ) {
        return financialTransactionApi.getTransactionPaths(teamId, TransactionFrequency.fromSlug(pathsKind));
    }

    @GetMapping("/{kind:ongoing|one-off|per-year}")
    @Operation(summary = "Search transactions by kind and filters")
    public List<FinancialTransactionDto> searchByKind(
        @ActiveTeamId UUID teamId,
        @PathVariable String kind,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate transactionDateFrom,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate transactionDateTo,
        @RequestParam(required = false) UUID categoryId,
        @RequestParam(required = false) UUID subcategoryId,
        @RequestParam(required = false) UUID budgetEntryId,
        @RequestParam(required = false) String username,
        @RequestParam(required = false) BigDecimal amountFrom,
        @RequestParam(required = false) BigDecimal amountTo,
        @RequestParam(required = false) EconomicTransactionType type
    ) {
        return financialTransactionApi.searchByKind(teamId, new FinancialTransactionSearchRequest(
            kind,
            transactionDateFrom,
            transactionDateTo,
            categoryId,
            subcategoryId,
            budgetEntryId,
            username,
            amountFrom,
            amountTo,
            type
        ));
    }

    @GetMapping("/ongoing/top-picks")
    @Operation(summary = "Get top ongoing transaction picks from the past month")
    public List<TransactionsTopPickResponse> topPicks(
        @ActiveTeamId UUID teamId,
        @RequestParam(defaultValue = "9") int limit,
        @RequestParam(required = false) String tz
    ) {
        return financialTransactionApi.topOngoingPicksPastMonth(teamId, limit, tz);
    }

    @DeleteMapping("/{transactionId}")
    @Operation(summary = "Delete a transaction by id")
    public void deleteById(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID transactionId
    ) {
        financialTransactionApi.deleteById(teamId, transactionId);
    }
}
