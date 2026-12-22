package gr.rtlan.schedule.finances.converter;

import java.math.RoundingMode;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.CreateFinancialTransactionContext;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.service.FinancialTransactionDateParser;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface FinancialTransactionConverter extends Converter<CreateFinancialTransactionContext, FinancialTransaction> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "team", source = "team")
    @Mapping(target = "budgetEntry", source = "budgetEntry")
    @Mapping(target = "user", source = "actor")
    @Mapping(target = "subcategory", source = "budgetEntry.subcategory")
    @Mapping(target = "type", source = "budgetEntry.subcategory.category.transactionType")
    @Mapping(target = "transactionDate", source = "transactionDate")
    @Mapping(target = "amount", ignore = true)
    @Mapping(target = "note", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    FinancialTransaction convert(@Nullable CreateFinancialTransactionContext source);

    @AfterMapping
    default void applyRequest(CreateFinancialTransactionContext source, @MappingTarget FinancialTransaction target) {
        target.setAmount(source.getRequest().amount().setScale(2, RoundingMode.HALF_UP));
        target.setNote(FinancialTransactionDateParser.trimToNull(source.getRequest().note()));
    }
}
