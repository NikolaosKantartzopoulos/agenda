package gr.rtlan.schedule.finances.converter;

import java.time.ZoneId;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.finances.converter.context.FinancialTransactionBrowseContext;
import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialTransactionFilterConverter extends Converter<FinancialTransactionBrowseContext, FinancialTransactionFilter> {

    @Mapping(target = "transactionDateFrom", ignore = true)
    @Mapping(target = "transactionDateTo", ignore = true)
    @Mapping(target = "username", ignore = true)
    @Mapping(target = "frequency", ignore = true)
    @Override

    FinancialTransactionFilter convert(@Nullable FinancialTransactionBrowseContext source);

    @AfterMapping
    default void applyBrowseRules(FinancialTransactionBrowseContext source, @MappingTarget FinancialTransactionFilter target) {
        ZoneId zone = ZoneId.systemDefault();
        if (source.getTransactionDateFrom() != null) {
            target.setTransactionDateFrom(source.getTransactionDateFrom().atStartOfDay(zone).toInstant());
        }
        if (source.getTransactionDateTo() != null) {
            target.setTransactionDateTo(source.getTransactionDateTo().plusDays(1).atStartOfDay(zone).toInstant());
        }

        String username = source.getUsername();
        target.setUsername(username == null || username.isBlank() ? null : username);
        target.setFrequency(TransactionFrequency.fromSlug(source.getKindSlug()));
    }
}
