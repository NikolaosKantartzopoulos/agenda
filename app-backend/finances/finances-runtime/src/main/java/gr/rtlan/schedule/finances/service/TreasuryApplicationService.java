package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotRequest;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryAccountDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;
import gr.rtlan.schedule.finances.dto.treasury.UpsertTreasuryAccountRequest;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface TreasuryApplicationService {
    TreasuryAccountDto createAccount(UUID teamId, UpsertTreasuryAccountRequest req);
    void createSnapshotsBulk(UUID teamId, BulkSnapshotRequest request, boolean overwrite);
    TreasuryMatrixDto matrixByDates(UUID teamId, LocalDate from, LocalDate to);
    TreasuryMatrixDto matrixYearlyAverages(UUID teamId);
    List<TreasuryAccountDto> listAccounts(UUID teamId);
    List<TreasurySnapshotDto> listSnapshotsOfDate(UUID teamId, LocalDate date);
    TreasuryAccountDto patchAccount(UUID teamId, UUID accountId, UpsertTreasuryAccountRequest req);
    void deleteAccount(UUID teamId, UUID accountId);
    void deleteSnapshotsOfDate(UUID teamId, LocalDate date);
}
