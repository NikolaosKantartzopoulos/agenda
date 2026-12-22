package gr.rtlan.schedule.finances.enums;

import lombok.Getter;

@Getter
public enum EconomicTransactionType {
    INCOME("Income"),
    EXPENSE("Expense");

    private final String displayName;

    EconomicTransactionType(String displayName) { this.displayName = displayName; }
}
