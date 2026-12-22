package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface CompareService {
    List<CompareRow> compare(UUID teamId, TransactionFrequency frequency, LocalDate from, LocalDate to);
}
