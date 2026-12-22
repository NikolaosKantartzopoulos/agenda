package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotRequest;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryAccountDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;
import gr.rtlan.schedule.finances.dto.treasury.UpsertTreasuryAccountRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TreasuryApplicationServiceImpl implements TreasuryApplicationService {

    private final TreasuryAccountService accountService;
    private final TreasuryMatrixService matrixService;
    private final TreasurySnapshotService snapshotService;

    @Override
    public TreasuryAccountDto createAccount(UUID teamId, UpsertTreasuryAccountRequest req) {
        return accountService.create(teamId, req);
    }

    @Override
    public void createSnapshotsBulk(UUID teamId, BulkSnapshotRequest request, boolean overwrite) {
        snapshotService.createBulk(teamId, request, overwrite);
    }

    @Override
    public TreasuryMatrixDto matrixByDates(UUID teamId, LocalDate from, LocalDate to) {
        return matrixService.buildDateMatrix(teamId, from, to);
    }

    @Override
    public TreasuryMatrixDto matrixYearlyAverages(UUID teamId) {
        return matrixService.buildYearlyAveragesMatrix(teamId);
    }

    @Override
    public List<TreasuryAccountDto> listAccounts(UUID teamId) {
        return accountService.list(teamId);
    }

    @Override
    public List<TreasurySnapshotDto> listSnapshotsOfDate(UUID teamId, LocalDate date) {
        return snapshotService.findAllByDate(teamId, date);
    }

    @Override
    public TreasuryAccountDto patchAccount(UUID teamId, UUID accountId, UpsertTreasuryAccountRequest req) {
        return accountService.patch(teamId, accountId, req);
    }

    @Override
    public void deleteAccount(UUID teamId, UUID accountId) {
        accountService.delete(teamId, accountId);
    }

    @Override
    public void deleteSnapshotsOfDate(UUID teamId, LocalDate date) {
        snapshotService.deleteAllByDate(teamId, date);
    }
}
