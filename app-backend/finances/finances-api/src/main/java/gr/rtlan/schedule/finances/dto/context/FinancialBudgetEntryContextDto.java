package gr.rtlan.schedule.finances.dto.context;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Data;

@Data
public class FinancialBudgetEntryContextDto {
    UUID categoryId;
    String categoryDisplayName;
    String categoryEffectiveHexColor;
    String categoryTransactionType;
    String categoryTransactionTypeDisplayName;
    UUID subcategoryId;
    String subcategoryDisplayName;
    String subcategoryHexColor;
    String subcategoryTiedUsername;
    String subcategoryEffectiveHexColor;
    UUID entryId;
    String entryDisplayName; // tied to a user ? user display name : Common
    BigDecimal expectedAbsoluteAnnualAmount;
    BigDecimal expectedAbsoluteMonthlyAmount;
    String currencySymbol;
    String currencyCode;
    String effectiveTransactionType; // mirrors category transaction type (INCOME | EXPENSE)
    String budgetEntryTiedUserUsername; // username or null for common
    String budgetEntryTiedUserHexColor;
    String budgetEntryTiedUserDisplayName; // username or Common
    String budgetEntryEffectiveHexColor; // tied to a user ? user color : subcategory color ?: category color
    String notes;
    String frequency; // PER_YEAR | ONE_OFF | ONGOING
    BigDecimal expectedSignedAnnualAmount;
    BigDecimal expectedSignedMonthlyAmount;
}
