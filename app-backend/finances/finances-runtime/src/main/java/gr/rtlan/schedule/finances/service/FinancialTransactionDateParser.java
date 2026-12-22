package gr.rtlan.schedule.finances.service;

import java.time.Instant;

import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
public final class FinancialTransactionDateParser {

    private FinancialTransactionDateParser() {}

    public static String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public static Instant parseDateOrNow(String isoDate) {
        if (isoDate == null || isoDate.isBlank()) {
            return Instant.now();
        }
        try {
            var parsedDate = java.time.LocalDate.parse(isoDate);
            return parsedDate.atStartOfDay(java.time.ZoneId.systemDefault()).toInstant();
        } catch (Exception ex) {
            try {
                return java.time.OffsetDateTime.parse(isoDate).toInstant();
            } catch (Exception ex2) {
                throw FinancesException.of(FinancesApplicationError.TRANSACTION_INVALID_DATE);
            }
        }
    }
}
