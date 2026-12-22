package gr.rtlan.schedule.finances.validator;

import java.time.LocalDate;

public record CompareDateRangeContext(LocalDate from, LocalDate to) {}
