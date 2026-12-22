package gr.rtlan.schedule.finances.dto.transactions;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;

public record FinancialTransactionSearchRequest(
    String kindSlug,
    LocalDate transactionDateFrom,
    LocalDate transactionDateTo,
    UUID categoryId,
    UUID subcategoryId,
    UUID budgetEntryId,
    String username,
    BigDecimal amountFrom,
    BigDecimal amountTo,
    EconomicTransactionType type
) {}
