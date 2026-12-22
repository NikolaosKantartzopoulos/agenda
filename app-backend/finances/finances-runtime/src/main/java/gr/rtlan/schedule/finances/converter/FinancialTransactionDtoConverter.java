package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialTransactionDtoConverter extends Converter<FinancialTransaction, FinancialTransactionDto> {

    @Mapping(target = "teamId", source = "team.teamId")
    @Mapping(target = "categoryId", source = "subcategory.category.id")
    @Mapping(target = "subcategoryId", source = "subcategory.id")
    @Mapping(target = "budgetEntryId", source = "budgetEntry.id")
    @Mapping(target = "username", source = "user.username")
    @Override
    FinancialTransactionDto convert(@Nullable FinancialTransaction source);
}
