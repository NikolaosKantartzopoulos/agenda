package gr.rtlan.schedule.finances.dto.transactions;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;


import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import lombok.Data;

@Data
public class FinancialTransactionDto {
    UUID id;

    UUID teamId;

    UUID categoryId;     // from subcategory.category.id
    UUID subcategoryId;

    UUID budgetEntryId;
    String username;     // nullable (AgendaApplicationUser.username)

    BigDecimal amount;
    EconomicTransactionType type;

    Instant transactionDate;
    String note;

    Instant updatedAt;
}
