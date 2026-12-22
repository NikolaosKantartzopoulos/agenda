package gr.rtlan.schedule.health.dto;

public record MacroRangeDto(
    Long id,
    String rangeName,
    Integer minCalories,
    Integer maxCalories,
    Integer minFat,
    Integer maxFat,
    Integer minProtein,
    Integer maxProtein,
    Integer minCarbs,
    Integer maxCarbs,
    Integer minFiber,
    Integer maxFiber
) {}
