package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionSearchRequest;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class FinancialTransactionBrowseContext {

    private final UUID teamId;
    private final String kindSlug;
    private final LocalDate transactionDateFrom;
    private final LocalDate transactionDateTo;
    private final UUID categoryId;
    private final UUID subcategoryId;
    private final UUID budgetEntryId;
    private final String username;
    private final BigDecimal amountFrom;
    private final BigDecimal amountTo;
    private final EconomicTransactionType type;

    public static FinancialTransactionBrowseContext from(UUID teamId, FinancialTransactionSearchRequest request) {
        return new FinancialTransactionBrowseContext(
            teamId,
            request.kindSlug(),
            request.transactionDateFrom(),
            request.transactionDateTo(),
            request.categoryId(),
            request.subcategoryId(),
            request.budgetEntryId(),
            request.username(),
            request.amountFrom(),
            request.amountTo(),
            request.type()
        );
    }
}
