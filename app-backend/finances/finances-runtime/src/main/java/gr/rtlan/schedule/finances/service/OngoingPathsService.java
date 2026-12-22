package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.ongoing.*;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import gr.rtlan.schedule.finances.repo.proj.BudgetEntryFrequencyRow;
import java.text.Collator;
import java.util.*;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.Cacheable;

@Service
@RequiredArgsConstructor
public class OngoingPathsService {

    private final BudgetEntryRepository beRepo;
    private final FinancialSubcategoryRepository subRepo;
    private final FinancialCategoryRepository catRepo;

    // Lookup by frequency (ONGOING or PER_YEAR)
    @Transactional(readOnly = true)
    @Cacheable(value = "transactionPaths", key = "{#teamId, #frequency}")
    public OngoingPathsResponse build(UUID teamId, TransactionFrequency frequency) {
        final List<BudgetEntryFrequencyRow> rows = beRepo.findByTeamAndFrequency(teamId, frequency);
        if (rows.isEmpty()) {
            return new OngoingPathsResponse(List.of());
        }

        final Map<UUID, List<OngoingEntryDto>> entriesBySub = rows.stream()
            .collect(Collectors.groupingBy(
                BudgetEntryFrequencyRow::getSubcategoryId,
                Collectors.mapping(this::toOngoingEntry, Collectors.toList())
            ));

        final Set<UUID> subIds = entriesBySub.keySet();
        final List<FinancialSubcategory> subs = subRepo.findAllById(subIds);
        final Map<UUID, List<FinancialSubcategory>> subsByCat = subs.stream()
            .collect(Collectors.groupingBy(sub -> sub.getCategory().getId(), LinkedHashMap::new, Collectors.toList()));
        final List<FinancialCategory> cats = catRepo.findAllById(subsByCat.keySet());

        final Collator collator = Collator.getInstance();
        collator.setStrength(Collator.PRIMARY);

        final List<OngoingCatDto> catDtos = cats.stream()
            .map(cat -> new OngoingCatDto(
                cat.getId(),
                cat.getDisplayName(),
                cat.getTransactionType().name(),
                cat.getHexColor(),
                subsByCat.getOrDefault(cat.getId(), List.of())
                    .stream()
                    .sorted(Comparator.comparing(FinancialSubcategory::getDisplayName, collator))
                    .map(sub -> new OngoingSubDto(
                        sub.getId(),
                        sub.getDisplayName(),
                        entriesBySub.getOrDefault(sub.getId(), List.of())
                            .stream()
                            .sorted(Comparator.comparing(OngoingEntryDto::fallbackLabel, collator))
                            .toList()
                    ))
                    .toList()
            ))
            .sorted(Comparator.comparing(OngoingCatDto::displayName, collator))
            .collect(Collectors.toCollection(ArrayList::new));

        return new OngoingPathsResponse(catDtos);
    }

    private OngoingEntryDto toOngoingEntry(BudgetEntryFrequencyRow row) {
        String username = row.getUsername();
        String fallback = (username == null || username.isBlank()) ? "Common" : username;
        return new OngoingEntryDto(row.getBudgetEntryId(), username, fallback);
    }
}
