package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Flat row; pivot in service/UI to build columns per account. */
public interface TreasurySnapshotMatrixRow {
    LocalDate   getReferencesSnapshotDate();
    UUID        getAccountId();
    String      getAccountDisplayName();
    String      getCurrencyCode();
    String      getOwnerUsername();
    String      getOwnerPrimaryColorHex();
    BigDecimal  getAmount();
}
