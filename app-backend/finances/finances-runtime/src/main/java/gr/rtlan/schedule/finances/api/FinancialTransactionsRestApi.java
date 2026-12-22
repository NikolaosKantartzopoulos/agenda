package gr.rtlan.schedule.finances.api;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.CreateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsBulkEditRequest;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/finances/transactions")
@RequiredArgsConstructor
@Tag(name = "Finances · Transactions")
public class FinancialTransactionsRestApi {

    private final FinancialTransactionApi financialTransactionApi;

    @PostMapping("/{kind:ongoing|per-year|one-off}")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a financial transaction")
    public FinancialTransactionDto create(
        @ActiveTeamId UUID teamId,
        @PathVariable String kind,
        @Valid @RequestBody CreateOngoingTransactionRequest req,
        @CurrentUsername String username
    ) {
        return financialTransactionApi.createTransaction(teamId, req, username, TransactionFrequency.fromSlug(kind));
    }

    @PostMapping("/bulk-edit")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Apply changes to multiple financial transactions")
    public void bulkEdit(@ActiveTeamId UUID teamId, @Valid @RequestBody TransactionsBulkEditRequest request) {
        financialTransactionApi.bulkEdit(teamId, request);
    }

    @PutMapping("/{kind:ongoing|per-year|one-off}/{txId}")
    @Operation(summary = "Update a financial transaction")
    public FinancialTransactionDto update(
        @ActiveTeamId UUID teamId,
        @PathVariable String kind,
        @PathVariable UUID txId,
        @Valid @RequestBody UpdateOngoingTransactionRequest req
    ) {
        return financialTransactionApi.updateTransaction(teamId, txId, req, TransactionFrequency.fromSlug(kind));
    }
}
