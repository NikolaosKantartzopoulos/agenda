package gr.rtlan.schedule.finances.mapper;

import gr.rtlan.schedule.finances.dto.transactions.FinancialTransactionDto;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;
public final class FinancialTransactionMapper {

    private FinancialTransactionMapper() {}

    public static FinancialTransactionDto toDto(FinancialTransaction tx) {
        if (tx == null) return null;

        var dto = new FinancialTransactionDto();
        dto.setId(tx.getId());
        dto.setTeamId(tx.getTeam() != null ? tx.getTeam().getTeamId() : null);
        dto.setCategoryId(
            tx.getSubcategory() != null && tx.getSubcategory().getCategory() != null
                ? tx.getSubcategory().getCategory().getId()
                : null
        );
        dto.setSubcategoryId(tx.getSubcategory() != null ? tx.getSubcategory().getId() : null);
        dto.setBudgetEntryId(tx.getBudgetEntry() != null ? tx.getBudgetEntry().getId() : null);
        dto.setUsername(tx.getUser() != null ? tx.getUser().getUsername() : null);

        dto.setAmount(tx.getAmount());
        dto.setType(tx.getType());
        dto.setTransactionDate(tx.getTransactionDate());
        dto.setNote(tx.getNote());
        dto.setUpdatedAt(tx.getUpdatedAt());

        return dto;
    }
}
