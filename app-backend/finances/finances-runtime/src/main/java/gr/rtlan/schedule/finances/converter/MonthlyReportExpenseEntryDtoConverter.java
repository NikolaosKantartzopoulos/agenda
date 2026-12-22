package gr.rtlan.schedule.finances.converter;

import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.RM;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.SCALE;

import java.time.format.TextStyle;
import java.util.Locale;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.MonthlyReportExpenseEntryContext;
import gr.rtlan.schedule.finances.dto.reports.MonthlyExpenseEntryDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MonthlyReportExpenseEntryDtoConverter extends Converter<MonthlyReportExpenseEntryContext, MonthlyExpenseEntryDto> {

    @Override
    default MonthlyExpenseEntryDto convert(@Nullable MonthlyReportExpenseEntryContext source) {
        return fromContext(source);
    }

    static MonthlyExpenseEntryDto fromContext(MonthlyReportExpenseEntryContext source) {
        if (source == null) {
            return null;
        }

        return new MonthlyExpenseEntryDto(
            source.getYearMonth().getYear(),
            source.getYearMonth().getMonthValue(),
            source.getYearMonth().getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH).toUpperCase(Locale.ENGLISH),
            source.getKey().category(),
            source.getKey().subcategory(),
            source.getValue().setScale(SCALE, RM),
            source.getTransactionType()
        );
    }
}
