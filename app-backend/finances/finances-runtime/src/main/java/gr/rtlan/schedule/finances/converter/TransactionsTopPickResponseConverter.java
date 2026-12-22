package gr.rtlan.schedule.finances.converter;

import java.time.Instant;
import java.util.UUID;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.dto.transactions.TransactionsTopPickResponse;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TransactionsTopPickResponseConverter
    extends Converter<FinancialTransactionQuickPick, TransactionsTopPickResponse> {

    @Override
    TransactionsTopPickResponse convert(@Nullable FinancialTransactionQuickPick source);

    default String map(UUID value) {
        return value == null ? null : value.toString();
    }

    default String map(Instant value) {
        return value == null ? null : value.toString();
    }
}
