package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.finances.converter.context.CreateTreasuryAccountContext;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryAccountDto;
import gr.rtlan.schedule.finances.dto.treasury.UpsertTreasuryAccountRequest;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.domain.TreasuryAccount;
import gr.rtlan.schedule.finances.repo.TreasuryAccountRepository;
import gr.rtlan.schedule.finances.validator.UniqueTreasuryAccountDisplayNameContext;
import gr.rtlan.schedule.finances.validator.UniqueTreasuryAccountDisplayNameValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
public class TreasuryAccountService {

    private final TreasuryAccountRepository accounts;
    private final AgendaApplicationTeamRepository teams;
    private final AgendaApplicationUserRepository users;
    private final ConversionService conversionService;
    private final UniqueTreasuryAccountDisplayNameValidator uniqueTreasuryAccountDisplayNameValidator;

    public List<TreasuryAccountDto> list(UUID teamId) {
        return accounts.findAllByTeam_TeamIdOrderByDisplayNameAsc(teamId)
            .stream().map(this::toDto).toList();
    }

    public TreasuryAccountDto create(UUID teamId, UpsertTreasuryAccountRequest req) {
        final String name = req.displayName().trim();
        uniqueTreasuryAccountDisplayNameValidator.validate(
            new UniqueTreasuryAccountDisplayNameContext(teamId, name, null)
        );

        AgendaApplicationTeam team = teams.getReferenceById(teamId);

        AgendaApplicationUser owner = null;
        if (StringUtils.hasText(req.ownerUsername())) {
            owner = users.findById(req.ownerUsername()).orElse(null);
        }

        TreasuryAccount entity = conversionService.convert(
            new CreateTreasuryAccountContext(team, name, owner), TreasuryAccount.class);

        TreasuryAccount saved = accounts.save(entity);
        return toDto(saved);
    }

    public TreasuryAccountDto patch(UUID teamId, UUID accountId, UpsertTreasuryAccountRequest req) {
        TreasuryAccount acc = accounts.findById(accountId)
            .filter(account -> account.getTeam().getTeamId().equals(teamId))
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.TREASURY_ACCOUNT_NOT_FOUND));

        if (req.displayName() != null) {
            String name = req.displayName().trim();
            if (!name.isEmpty() && !name.equalsIgnoreCase(acc.getDisplayName())) {
                uniqueTreasuryAccountDisplayNameValidator.validate(
                    new UniqueTreasuryAccountDisplayNameContext(teamId, name, accountId)
                );
                acc.setDisplayName(name);
            }
        }

        if (req.ownerUsername() != null) {
            if (req.ownerUsername().isBlank()) {
                acc.setOwner(null);
            } else {
                AgendaApplicationUser ownerUser = users.findByUsername(req.ownerUsername())
                    .orElseThrow(() -> FinancesException.of(FinancesApplicationError.TREASURY_OWNER_NOT_FOUND));
                acc.setOwner(ownerUser);
            }
        }

        return toDto(acc);
    }

    public void delete(UUID teamId, UUID accountId) {
        long deletedCount = accounts.deleteByAccountIdAndTeam_TeamId(accountId, teamId);
        if (deletedCount == 0) {
            throw FinancesException.of(FinancesApplicationError.TREASURY_ACCOUNT_NOT_FOUND);
        }
        // snapshots are ON DELETE CASCADE via FK
    }

    private TreasuryAccountDto toDto(TreasuryAccount account) {
        String ownerUsername = account.getOwner() != null ? account.getOwner().getUsername() : null;
        String ownerDisplay = account.getOwner() != null ? account.getOwner().getDisplayName() : null;
        String ownerColor   = account.getOwner() != null ? account.getOwner().getPrimaryColorHex() : null;

        return new TreasuryAccountDto(
            account.getAccountId(),
            account.getTeam().getTeamId(),
            account.getDisplayName(),
            account.getCurrencyCode(),
            ownerUsername,
            ownerDisplay,
            ownerColor
        );
    }
}
