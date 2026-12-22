package gr.rtlan.schedule.finances.enums;

import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;

public enum TransactionFrequency {
    PER_YEAR,  // yearly
    ONGOING,        // running / tracked
    ONE_OFF         // one-time
    ;

    public static TransactionFrequency fromSlug(String slug) {
        return switch (slug) {
            case "ongoing"  -> ONGOING;
            case "per-year" -> PER_YEAR;
            case "one-off"  -> ONE_OFF;
            default -> throw FinancesException.of(
                FinancesApplicationError.TRANSACTION_FREQUENCY_UNKNOWN,
                "Unknown frequency slug: " + slug
            );
        };
    }

    public String toSlug() {
        return switch (this) {
            case ONGOING -> "ongoing";
            case PER_YEAR -> "per-year";
            case ONE_OFF -> "one-off";
        };
    }
}
