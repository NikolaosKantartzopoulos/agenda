package gr.rtlan.schedule.finances.dto.context;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import lombok.Data;

@Data
public class FinancialSubcategoryContextDto {
    UUID categoryId;
    String categoryDisplayName;
    String categoryEffectiveHexColor;
    String categoryTransactionType;
    String categoryTransactionTypeDisplayName;
    UUID subcategoryId;
    String subcategoryDisplayName;
    String subcategoryHexColor;
    String subcategoryTiedUsername;
    String subcategoryTiedUserHexColor;
    String subcategoryTiedUserDisplayName;
    String subcategoryEffectiveHexColor; // tied to a user ? user color : subcategory color ?: category color
    /** All linked budget entry ids for this subcategory (one per assignee). */
    List<UUID> budgetEntryIds = new ArrayList<>();
    int budgetEntryCount;
    BigDecimal absoluteSubcategoryTotalAmount;
    BigDecimal signedSubcategoryTotalAmount;
}
