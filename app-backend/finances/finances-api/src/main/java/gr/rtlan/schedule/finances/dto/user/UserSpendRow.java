package gr.rtlan.schedule.finances.dto.user;

import java.math.BigDecimal;

public record UserSpendRow(
    String username,          // nullable -> "Common" or null if you want to group that way
    String categoryId,
    String categoryName,
    String subcategoryId,
    String subcategoryName,
    BigDecimal amount         // total for the requested window
) {}
