package gr.rtlan.schedule.finances.converter;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.CompareRowContext;
import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.repo.proj.CompareRowRaw;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CompareRowConverter extends Converter<CompareRowContext, CompareRow> {

    @Override
    default CompareRow convert(@Nullable CompareRowContext source) {
        if (source == null) {
            return null;
        }

        BigDecimal zero = BigDecimal.ZERO;
        int ratioScale = 4;

        CompareRowRaw row = source.getRow();
        BigDecimal expectedRaw = row.getExpectedYearlyAccordingToBudget();
        BigDecimal projectedRaw = row.getProjectedYearlyAccordingToBudget();

        BigDecimal expected = expectedRaw != null ? expectedRaw : zero;
        BigDecimal projected = projectedRaw != null ? projectedRaw : zero;

        BigDecimal ratio = expected.signum() == 0
            ? zero
            : projected.divide(expected, ratioScale, RoundingMode.HALF_UP);

        return new CompareRow(
            row.getBudgetEntryId(),
            row.getCategoryId(),
            row.getSubcategoryId(),
            row.getUsername(),
            row.getCategoryName(),
            row.getSubcategoryName(),
            expectedRaw,
            projectedRaw,
            ratio
        );
    }
}
