package gr.rtlan.schedule.finances.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FinancesContextLoadService {

    private final FinancialCategoryRepository financialCategoryRepository;
    private final FinancialSubcategoryRepository financialSubcategoryRepository;
    private final BudgetEntryRepository budgetEntryRepository;

    public LoadedContext load(UUID teamId) {
        List<FinancialCategory> categories = financialCategoryRepository.findAllByTeam_TeamId(teamId);
        List<FinancialSubcategory> subcategories =
            financialSubcategoryRepository.findContextBundleByTeamId(teamId);
        List<BudgetEntry> budgetEntries = budgetEntryRepository.findContextBundleByTeamId(teamId);
        return new LoadedContext(categories, subcategories, budgetEntries);
    }

    public record LoadedContext(
        List<FinancialCategory> categories,
        List<FinancialSubcategory> subcategories,
        List<BudgetEntry> budgetEntries
    ) {
    }
}
