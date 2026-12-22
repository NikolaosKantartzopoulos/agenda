package gr.rtlan.schedule.health.domain;

import java.math.BigDecimal;

import gr.rtlan.schedule.health.dto.FoodEntryNutritionDetails;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class FoodEntryBody {

    private Integer kcal;

    private BigDecimal protein;

    private BigDecimal carbs;

    private BigDecimal fat;

    private BigDecimal fiber;

    private FoodEntryNutritionDetails details;
}
