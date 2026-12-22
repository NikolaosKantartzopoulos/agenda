package gr.rtlan.schedule.finances.dto.transactions;

import gr.rtlan.schedule.finances.dto.UpdateOngoingTransactionRequest;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.Set;
import java.util.UUID;

public record TransactionsBulkEditRequest(
    @NotEmpty Set<@NotNull UUID> ids,
    @NotNull @Valid UpdateOngoingTransactionRequest changes,
    TransactionFrequency destinationFrequency
) {}
