package gr.rtlan.schedule.info.dto;

import java.time.Instant;

import lombok.Data;

@Data
public class FruitsAndVegetablesSeasonDto {

    private String name;
    private String nameGr;
    private String emoji;
    private Instant seasonStartDate;
    private Instant seasonEndDate;
    private String type;
    private Instant createdAt;
    private Instant updatedAt;
}
