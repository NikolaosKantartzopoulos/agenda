package gr.rtlan.schedule.calendar.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EventSeriesWriteRequest {
    @NotBlank(groups = CalendarCreateValidation.class)
    private String seriesTitle;
}
