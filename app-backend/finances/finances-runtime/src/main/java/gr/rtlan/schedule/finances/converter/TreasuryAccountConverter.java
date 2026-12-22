package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.finances.converter.context.CreateTreasuryAccountContext;
import gr.rtlan.schedule.finances.domain.TreasuryAccount;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TreasuryAccountConverter extends Converter<CreateTreasuryAccountContext, TreasuryAccount> {

    @Mapping(target = "accountId", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "currencyCode", constant = "EUR")
    @Mapping(target = "createdAt", ignore = true)
    @Override

    TreasuryAccount convert(@Nullable CreateTreasuryAccountContext source);
}
