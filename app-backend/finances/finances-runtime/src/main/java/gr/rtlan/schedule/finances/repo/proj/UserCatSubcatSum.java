package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;
import java.util.UUID;

public interface UserCatSubcatSum {
    String getOwnerUsername();
    UUID getCategoryId();
    String getCategoryName();
    UUID getSubcategoryId();
    String getSubcategoryName();
    BigDecimal getTotal();
}
