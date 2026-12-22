package gr.rtlan.schedule.finances.service;

import java.util.UUID;

import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.finances.converter.context.FinancesRawContext;
import gr.rtlan.schedule.finances.dto.context.FinancesContextResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinancesContextServiceImpl implements FinancesContextService {

    private final BudgetEntryService budgetEntryService;
    private final FinancesContextLoadService financesContextLoadService;
    private final ConversionService conversionService;

    @Transactional
    public FinancesContextResponse getContext(UUID teamId) {
        budgetEntryService.ensureBudgetEntriesForOwnedSubcategories(teamId);

        FinancesContextLoadService.LoadedContext loaded = financesContextLoadService.load(teamId);
        LOG.debug("Loaded raw context for team {} -> cats={}, subs={}, entries={}",
            teamId, loaded.categories().size(), loaded.subcategories().size(), loaded.budgetEntries().size());

        FinancesRawContext raw = new FinancesRawContext(loaded.categories(), loaded.subcategories(), loaded.budgetEntries());
        FinancesContextResponse response = conversionService.convert(raw, FinancesContextResponse.class);

        if (response == null) {
            throw new IllegalStateException("FinancesContextResponse conversion returned null");
        }

        return response;
    }
}
