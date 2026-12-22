package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotItem;
import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotRequest;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;
import gr.rtlan.schedule.finances.repo.TreasurySnapshotRepository;
import gr.rtlan.schedule.finances.validator.TreasurySnapshotAccountsContext;
import gr.rtlan.schedule.finances.validator.TreasurySnapshotAccountsValidator;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class TreasurySnapshotService {

    private final TreasurySnapshotRepository snapshots;
    private final ConversionService conversionService;
    private final TreasurySnapshotAccountsValidator treasurySnapshotAccountsValidator;

    @PersistenceContext
    private EntityManager em;

    /** Defaults to overwrite=true. */
    public void createBulk(UUID teamId, BulkSnapshotRequest req) {
        createBulk(teamId, req, true);
    }

    @Transactional
    public void createBulk(UUID teamId, BulkSnapshotRequest req, boolean overwrite) {
        Objects.requireNonNull(teamId, "teamId");
        final LocalDate date = Objects.requireNonNull(req.getReferencesSnapshotDate(), "referencesSnapshotDate required");
        final List<BulkSnapshotItem> items = Objects.requireNonNullElseGet(req.getItems(), List::of);

        // When editing, if the date changed, delete rows for the old date
        final LocalDate originalDate = req.getOriginalSnapshotDate();
        if (originalDate != null && !originalDate.equals(date)) {
            snapshots.deleteByTeam_TeamIdAndReferencesSnapshotDate(teamId, originalDate);
        }

        // dedupe by accountId
        final LinkedHashMap<UUID, BigDecimal> byAccount = items.stream()
            .filter(it -> it != null && it.getAccountId() != null)
            .collect(Collectors.toMap(
                BulkSnapshotItem::getAccountId,
                it -> normalize(it.getAmount()),
                (previous, next) -> next,
                LinkedHashMap::new
            ));

        // If overwrite=true and nothing to write, just clear the *new* day and return
        if (overwrite && byAccount.isEmpty()) {
            snapshots.deleteByTeam_TeamIdAndReferencesSnapshotDate(teamId, date);
            return;
        }

        treasurySnapshotAccountsValidator.validate(
            new TreasurySnapshotAccountsContext(teamId, byAccount.keySet())
        );

        // replace-all on new date
        if (overwrite) {
            snapshots.deleteByTeam_TeamIdAndReferencesSnapshotDate(teamId, date);
        }

        // upsert rows
        byAccount.forEach((accountId, amount) -> snapshots.upsertOne(
            UUID.randomUUID(),
            teamId,
            date,
            accountId,
            amount
        ));
    }

    @Transactional(readOnly = true)
    public List<TreasurySnapshotDto> findAllByDate(UUID teamId, LocalDate date) {
        final var rows = snapshots.findAllByTeam_TeamIdAndReferencesSnapshotDateOrderByAccount_DisplayNameAsc(teamId, date);
        return rows.stream().map(snapshot -> conversionService.convert(snapshot, TreasurySnapshotDto.class)).toList();
    }

    public void deleteAllByDate(UUID teamId, LocalDate date) {
        snapshots.deleteByTeam_TeamIdAndReferencesSnapshotDate(teamId, date);
    }

    /* helpers */

    private static BigDecimal normalize(BigDecimal in) {
        if (in == null) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return in.setScale(2, RoundingMode.HALF_UP);
    }
}
