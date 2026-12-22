package gr.rtlan.schedule.finances.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Year;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixColumnMeta;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixMode;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixRow;
import gr.rtlan.schedule.finances.repo.TreasurySnapshotRepository;
import gr.rtlan.schedule.finances.repo.proj.TreasurySnapshotMatrixRow;

@Service
@Transactional
@RequiredArgsConstructor
public class TreasuryMatrixService {

    private final TreasurySnapshotRepository snapshots;

    /** Mode 1: raw date rows (each distinct references_snapshot_date). */
    public TreasuryMatrixDto buildDateMatrix(UUID teamId, LocalDate from, LocalDate to) {
        final List<TreasurySnapshotMatrixRow> rows =
            snapshots.fetchMatrix(teamId, from, to);

        final LinkedHashMap<UUID, TreasuryMatrixColumnMeta> columns = buildColumns(rows);

        Map<LocalDate, List<TreasurySnapshotMatrixRow>> byDate = rows.stream()
            .collect(Collectors.groupingBy(
                TreasurySnapshotMatrixRow::getReferencesSnapshotDate,
                TreeMap::new,
                Collectors.toList()
            ));

        List<TreasuryMatrixRow> outRows = byDate.entrySet().stream()
            .map(dateEntry -> buildDateRow(dateEntry.getKey(), dateEntry.getValue(), columns.keySet()))
            .toList();

        return new TreasuryMatrixDto(
            teamId,
            TreasuryMatrixMode.DATES,
            from, to,
            new ArrayList<>(columns.values()),
            outRows
        );
    }

    /**
     * Mode 2: yearly averages per account.
     * For each (year, account) compute the average of all snapshot amounts **in that calendar year**.
     */
    public TreasuryMatrixDto buildYearlyAveragesMatrix(UUID teamId) {
        final List<TreasurySnapshotMatrixRow> rows =
            snapshots.fetchMatrix(teamId, null, null);

        if (rows.isEmpty()) {
            return new TreasuryMatrixDto(
                teamId, TreasuryMatrixMode.YEARLY_AVERAGES, null, null,
                List.of(), List.of()
            );
        }

        final LinkedHashMap<UUID, TreasuryMatrixColumnMeta> columns = buildColumns(rows);

        Map<Integer, Map<UUID, List<BigDecimal>>> accByYear = rows.stream()
            .filter(row -> row.getReferencesSnapshotDate() != null)
            .collect(Collectors.groupingBy(
                row -> Year.from(row.getReferencesSnapshotDate()).getValue(),
                TreeMap::new,
                Collectors.groupingBy(
                    TreasurySnapshotMatrixRow::getAccountId,
                    Collectors.mapping(
                        row -> row.getAmount() == null ? BigDecimal.ZERO : row.getAmount(),
                        Collectors.toList()
                    )
                )
            ));

        List<TreasuryMatrixRow> out = accByYear.entrySet().stream()
            .map(yearEntry -> buildYearRow(yearEntry.getKey(), yearEntry.getValue(), columns.keySet()))
            .collect(Collectors.toCollection(ArrayList::new));

        return new TreasuryMatrixDto(
            teamId,
            TreasuryMatrixMode.YEARLY_AVERAGES,
            null, null,
            new ArrayList<>(columns.values()),
            out
        );
    }

    private static LinkedHashMap<UUID, TreasuryMatrixColumnMeta> buildColumns(List<TreasurySnapshotMatrixRow> rows) {
        return rows.stream().collect(Collectors.toMap(
            TreasurySnapshotMatrixRow::getAccountId,
            row -> new TreasuryMatrixColumnMeta(
                row.getAccountId(),
                row.getAccountDisplayName(),
                row.getCurrencyCode(),
                row.getOwnerUsername(),
                row.getOwnerPrimaryColorHex()
            ),
            (left, right) -> left,
            LinkedHashMap::new
        ));
    }

    private static TreasuryMatrixRow buildDateRow(
        LocalDate date,
        List<TreasurySnapshotMatrixRow> dateRows,
        Iterable<UUID> accountIds
    ) {
        Map<UUID, BigDecimal> map = zeroFilledMap(accountIds);
        BigDecimal total = dateRows.stream()
            .map(row -> {
                BigDecimal val = row.getAmount() == null ? BigDecimal.ZERO : row.getAmount();
                map.put(row.getAccountId(), val);
                return val;
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new TreasuryMatrixRow(date, null, map, total);
    }

    private static TreasuryMatrixRow buildYearRow(
        int year,
        Map<UUID, List<BigDecimal>> amountsByAccount,
        Iterable<UUID> accountIds
    ) {
        Map<UUID, BigDecimal> values = zeroFilledMap(accountIds);
        BigDecimal total = amountsByAccount.entrySet().stream()
            .filter(accEntry -> !accEntry.getValue().isEmpty())
            .map(accEntry -> {
                List<BigDecimal> amounts = accEntry.getValue();
                BigDecimal sum = amounts.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
                BigDecimal avg = sum.divide(
                    BigDecimal.valueOf(amounts.size()), 2, RoundingMode.HALF_UP);
                values.put(accEntry.getKey(), avg);
                return avg;
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new TreasuryMatrixRow(null, year, values, total);
    }

    private static Map<UUID, BigDecimal> zeroFilledMap(Iterable<UUID> accountIds) {
        Map<UUID, BigDecimal> map = new LinkedHashMap<>();
        accountIds.forEach(accountId -> map.put(accountId, BigDecimal.ZERO));
        return map;
    }
}
