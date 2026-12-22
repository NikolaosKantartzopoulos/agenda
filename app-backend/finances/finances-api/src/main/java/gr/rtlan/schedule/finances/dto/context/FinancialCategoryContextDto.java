package gr.rtlan.schedule.finances.dto.context;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Data;

@Data
public class FinancialCategoryContextDto {
    UUID categoryId;
    String categoryDisplayName;
    String categoryHexColor;
    String effectiveHexColor;
    String categoryTransactionType;
    String categoryTransactionTypeDisplayName;
    BigDecimal absoluteCategoryTotalAmount;
    BigDecimal signedCategoryTotalAmount;
}
