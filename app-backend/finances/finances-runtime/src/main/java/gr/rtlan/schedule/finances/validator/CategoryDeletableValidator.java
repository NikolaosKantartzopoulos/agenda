package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CategoryDeletableValidator implements Validator<CategoryDeletableContext> {

    private final FinancialTransactionRepository txRepo;
    private final FinancialSubcategoryRepository subcategoryRepo;

    @Override
    public void validate(CategoryDeletableContext context) {
        UUID categoryId = context.categoryId();
        UUID teamId = context.teamId();

        long txCount = txRepo.countByCategory(categoryId);
        if (txCount > 0) {
            List<UUID> subIdsWithTx = txRepo.findSubcategoryIdsWithTransactionsByCategory(categoryId);
            LOG.warn("Category.delete forbidden teamId={} categoryId={} txCount={}", teamId, categoryId, txCount);
            throw FinancesException.of(
                FinancesApplicationError.CATEGORY_DELETE_FORBIDDEN_HAS_TRANSACTIONS,
                "Cannot delete category: it is used by transactions via subcategories."
            ).withMeta(Map.of(
                "teamId", teamId.toString(),
                "categoryId", categoryId.toString(),
                "transactionCount", Long.toString(txCount),
                "subcategoryIdsWithTransactions", subIdsWithTx
            ));
        }

        long subCount = subcategoryRepo.countByCategory_Id(categoryId);
        if (subCount > 0) {
            List<UUID> subIds = subcategoryRepo.findIdsByCategory(categoryId);
            LOG.warn("Category.delete forbidden teamId={} categoryId={} subCount={}", teamId, categoryId, subCount);
            throw FinancesException.of(
                FinancesApplicationError.CATEGORY_DELETE_FORBIDDEN_HAS_SUBCATS,
                "Cannot delete category: it is used by subcategories."
            ).withMeta(Map.of(
                "teamId", teamId.toString(),
                "categoryId", categoryId.toString(),
                "subcategoryCount", Long.toString(subCount),
                "subcategoryIds", subIds
            ));
        }
    }
}
