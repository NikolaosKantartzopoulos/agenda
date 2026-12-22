package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.repo.proj.TopOngoingPick;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialTransactionQuickPickConverter extends Converter<TopOngoingPick, FinancialTransactionQuickPick> {

    @Override
    FinancialTransactionQuickPick convert(@Nullable TopOngoingPick source);

    default long map(Long value) {
        return value == null ? 0L : value;
    }
}
