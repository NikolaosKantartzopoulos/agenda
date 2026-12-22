package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.converter.context.ExpectedBalanceContext;
import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;
import gr.rtlan.schedule.finances.repo.CompareRepository;
import gr.rtlan.schedule.finances.repo.YearlyBudgetAggRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BudgetAnalysisServiceImpl implements BudgetAnalysisService {

    private final YearlyBudgetAggRepository yearlyBudgetAggRepository;
    private final CompareRepository compareRepo;
    private final ConversionService conversionService;

    @Override
    public ExpectedBalanceResponse expectedBalance(UUID teamId, int year, int monthsPeriod) {
        LocalDate to = LocalDate.now();
        LocalDate from = to.minusMonths(Math.max(1, monthsPeriod)).plusDays(1);

        BigDecimal income = yearlyBudgetAggRepository.sumPerYearIncome(teamId, year);
        BigDecimal expenses = yearlyBudgetAggRepository.sumPerYearExpenses(teamId, year);
        List<BigDecimal> projectedRows = compareRepo.projectedYearlyOngoingExpenseRows(teamId, from, to);
        BigDecimal oneOff = yearlyBudgetAggRepository.sumOneOffExpenses(teamId, year);

        return conversionService.convert(
            new ExpectedBalanceContext(year, monthsPeriod, from, to, income, expenses, projectedRows, oneOff),
            ExpectedBalanceResponse.class);
    }
}
