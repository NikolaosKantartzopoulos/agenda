package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.FinancialTransactionFilter;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionQuickPick;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import gr.rtlan.schedule.finances.repo.proj.TopOngoingPick;
import gr.rtlan.schedule.finances.repo.spec.FinancialTransactionSpecifications;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialTransactionQueryService {

    private final FinancialTransactionRepository txRepo;
    private final ConversionService conversionService;

    @Transactional(readOnly = true)
    public List<FinancialTransactionDto> findLatestByKind(
        UUID teamId,
        TransactionFrequency transactionFrequency,
        int limit
    ) {
        int pageSize = (limit <= 0 ? 5 : limit);
        // Dates are stored at start-of-day, so transactionDate alone ties every row from the same day.
        var pageRequest = PageRequest.of(
            0,
            pageSize,
            Sort.by(
                Sort.Order.desc("updatedAt"),
                Sort.Order.desc("transactionDate"),
                Sort.Order.desc("id")
            )
        );

        var entities = txRepo.findByTeam_TeamIdAndBudgetEntry_Frequency(
            teamId, transactionFrequency, pageRequest);

        // LOG.info(
        //     "TX_LATEST select teamId={} frequency={} limit={} order=updatedAtDesc,transactionDateDesc,idDesc rows={}",
        //     teamId,
        //     transactionFrequency,
        //     pageSize,
        //     entities.stream()
        //         .map(tx -> tx.getId()
        //             + "|date=" + tx.getTransactionDate()
        //             + "|updated=" + tx.getUpdatedAt()
        //             + "|created=" + tx.getCreatedAt())
        //         .toList()
        // );

        return entities.stream()
            .map(entity -> conversionService.convert(entity, FinancialTransactionDto.class))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<FinancialTransactionDto> findByFilter(FinancialTransactionFilter filter) {
        var spec = FinancialTransactionSpecifications.byFilter(filter);
        var entities = txRepo.findAll(spec, Sort.by(Sort.Direction.DESC, "transactionDate"));
        return entities.stream()
            .map(entity -> conversionService.convert(entity, FinancialTransactionDto.class))
            .toList();
    }

    @Cacheable(value = "topPicks", key = "{#teamId, #limit, #zone.id}")
    public List<FinancialTransactionQuickPick> getTopOngoingPicksPastMonth(UUID teamId, int limit, ZoneId zone) {
        int cap = Math.max(1, limit);
        LocalDate today = LocalDate.now(zone);
        Instant rangeEnd = today.plusDays(1).atStartOfDay(zone).toInstant();
        Instant recentStart = today.minusDays(365).atStartOfDay(zone).toInstant();

        List<TopOngoingPick> recentRows = txRepo.findTopOngoingPicksLastMonth(
            teamId, recentStart, rangeEnd, PageRequest.of(0, cap));
        List<FinancialTransactionQuickPick> merged = new ArrayList<>(mapTopOngoingToQuickPicks(recentRows));
        if (merged.size() >= cap) {
            return merged;
        }

        Set<String> seen = quickPickKeys(merged);
        List<TopOngoingPick> olderRows = txRepo.findTopOngoingPicksLastMonth(
            teamId, Instant.EPOCH, recentStart, PageRequest.of(0, cap * 4));
        olderRows.stream()
            .filter(pick -> seen.add(topPickKey(pick.getEntryId(), pick.getSubcategoryId(), pick.getCategoryId())))
            .limit(cap - merged.size())
            .map(pick -> conversionService.convert(pick, FinancialTransactionQuickPick.class))
            .forEach(merged::add);
        return merged;
    }

    private List<FinancialTransactionQuickPick> mapTopOngoingToQuickPicks(List<TopOngoingPick> rows) {
        return rows.stream()
            .map(row -> conversionService.convert(row, FinancialTransactionQuickPick.class))
            .toList();
    }

    private static Set<String> quickPickKeys(List<FinancialTransactionQuickPick> picks) {
        return picks.stream()
            .map(pick -> topPickKey(pick.entryId(), pick.subcategoryId(), pick.categoryId()))
            .collect(Collectors.toCollection(HashSet::new));
    }

    private static String topPickKey(UUID entryId, UUID subcategoryId, UUID categoryId) {
        return entryId + "|" + subcategoryId + "|" + categoryId;
    }
}
