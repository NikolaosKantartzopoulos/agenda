package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.converter.context.CompareRowContext;
import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.repo.CompareRepository;
import gr.rtlan.schedule.finances.validator.CompareDateRangeContext;
import gr.rtlan.schedule.finances.validator.CompareDateRangeValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CompareServiceImpl implements CompareService {

    private final CompareRepository repo;
    private final CompareDateRangeValidator compareDateRangeValidator;
    private final ConversionService conversionService;

    public List<CompareRow> compare(UUID teamId, TransactionFrequency frequency, LocalDate from, LocalDate to) {
        compareDateRangeValidator.validate(new CompareDateRangeContext(from, to));
        return repo.compareRows(teamId, from, to, frequency.name()).stream()
            .map(row -> conversionService.convert(new CompareRowContext(row), CompareRow.class))
            .toList();
    }
}
