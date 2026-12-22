package gr.rtlan.schedule.finances.service.monthlyreport;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import lombok.Data;

import java.math.BigDecimal;
import java.time.YearMonth;

@Data
public class MonthlyReportTx {
    public YearMonth ym;
    public MonthlyReportType type;
    public String category;
    public String subcategory;
    public BigDecimal amount;
    public TransactionFrequency freq;
}
