package gr.rtlan.schedule.finances.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotRequest;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryAccountDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;
import gr.rtlan.schedule.finances.dto.treasury.UpsertTreasuryAccountRequest;
import gr.rtlan.schedule.finances.service.TreasuryApplicationService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TreasuryApiImpl implements TreasuryApi {

    private final TreasuryApplicationService treasuryApplicationService;

    @Override
    public TreasuryAccountDto createAccount(UUID teamId, UpsertTreasuryAccountRequest req) {
        return treasuryApplicationService.createAccount(teamId, req);
    }

    @Override
    public void createSnapshotsBulk(UUID teamId, BulkSnapshotRequest request, boolean overwrite) {
        treasuryApplicationService.createSnapshotsBulk(teamId, request, overwrite);
    }

    @Override
    public TreasuryMatrixDto matrixByDates(UUID teamId, LocalDate from, LocalDate to) {
        return treasuryApplicationService.matrixByDates(teamId, from, to);
    }

    @Override
    public TreasuryMatrixDto matrixYearlyAverages(UUID teamId) {
        return treasuryApplicationService.matrixYearlyAverages(teamId);
    }

    @Override
    public List<TreasuryAccountDto> listAccounts(UUID teamId) {
        return treasuryApplicationService.listAccounts(teamId);
    }

    @Override
    public List<TreasurySnapshotDto> listSnapshotsOfDate(UUID teamId, LocalDate date) {
        return treasuryApplicationService.listSnapshotsOfDate(teamId, date);
    }

    @Override
    public TreasuryAccountDto patchAccount(UUID teamId, UUID accountId, UpsertTreasuryAccountRequest req) {
        return treasuryApplicationService.patchAccount(teamId, accountId, req);
    }

    @Override
    public void deleteAccount(UUID teamId, UUID accountId) {
        treasuryApplicationService.deleteAccount(teamId, accountId);
    }

    @Override
    public void deleteSnapshotsOfDate(UUID teamId, LocalDate date) {
        treasuryApplicationService.deleteSnapshotsOfDate(teamId, date);
    }
}
