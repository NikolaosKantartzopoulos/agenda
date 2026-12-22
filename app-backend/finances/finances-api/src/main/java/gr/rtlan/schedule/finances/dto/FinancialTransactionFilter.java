package gr.rtlan.schedule.finances.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import lombok.Data;

@Data
public class FinancialTransactionFilter {
    private UUID teamId;                  // required guard

    private Instant transactionDateFrom;  // inclusive
    private Instant transactionDateTo;    // inclusive

    private UUID categoryId;
    private UUID subcategoryId;
    private UUID budgetEntryId;
    private String username;

    private BigDecimal amountFrom;        // inclusive
    private BigDecimal amountTo;          // inclusive

    private EconomicTransactionType type; // INCOME | EXPENSE

    private TransactionFrequency frequency; // ONGOING | ONE_OFF | PER_YEAR
}
