package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class SubcategoryDeletableValidator implements Validator<SubcategoryDeletableContext> {

    private final FinancialTransactionRepository txRepo;

    @Override
    public void validate(SubcategoryDeletableContext context) {
        UUID subcategoryId = context.subcategoryId();
        long txCount = txRepo.countBySubcategory(subcategoryId);
        if (txCount > 0) {
            LOG.debug("Subcategory.delete: has transactions subId={} txCount={}", subcategoryId, txCount);
            throw FinancesException.of(
                    FinancesApplicationError.SUBCATEGORY_DELETE_FORBIDDEN_HAS_TRANSACTIONS,
                    "Cannot delete subcategory: it is used by transactions."
                )
                .withMeta(Map.of(
                    "subcategoryId", subcategoryId,
                    "teamId", context.teamId(),
                    "transactionCount", txCount
                ));
        }
    }
}
