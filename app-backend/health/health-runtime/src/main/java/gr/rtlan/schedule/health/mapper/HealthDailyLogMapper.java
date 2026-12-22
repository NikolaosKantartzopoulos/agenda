package gr.rtlan.schedule.health.mapper;

import gr.rtlan.schedule.health.dto.CyclingSection;
import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;
import gr.rtlan.schedule.health.dto.HrZonesSection;
import gr.rtlan.schedule.health.dto.NutritionSection;
import gr.rtlan.schedule.health.dto.RunningSection;
import gr.rtlan.schedule.health.domain.HealthDailyLog;
import gr.rtlan.schedule.health.util.DurationFormat;

public final class HealthDailyLogMapper {

    private HealthDailyLogMapper() {}

    public static DailyLogResponse toResponse(HealthDailyLog entity) {
        var id = entity.getId();
        return new DailyLogResponse(
            id.getLogDate(),
            entity.getWeight(),
            new NutritionSection(
                entity.getCaloriesConsumed(),
                entity.getFatGrams(),
                entity.getProteinGrams(),
                entity.getCarbsGrams(),
                entity.getFiberGrams(),
                entity.getDietDescription(),
                entity.getLoggedFoods()
            ),
            toCyclingSection(entity),
            toRunningSection(entity),
            entity.getVersion()
        );
    }

    public static void applyAll(HealthDailyLog entity, DailyLogRequest request) {
        var nutrition = request.nutrition();
        entity.setWeight(request.weight());
        entity.setCaloriesConsumed(nutrition.caloriesConsumed());
        entity.setFatGrams(nutrition.fatGrams());
        entity.setProteinGrams(nutrition.proteinGrams());
        entity.setCarbsGrams(nutrition.carbsGrams());
        entity.setFiberGrams(nutrition.fiberGrams());
        entity.setDietDescription(nutrition.dietDescription());
        if (nutrition.loggedFoods() != null) {
            entity.setLoggedFoods(nutrition.loggedFoods());
        }
        applyCycling(entity, request.cycling());
        applyRunning(entity, request.running());
    }

    private static void applyCycling(HealthDailyLog entity, CyclingSection cycling) {
        if (cycling == null) {
            clearCycling(entity);
            return;
        }

        entity.setCaloriesBurned(cycling.caloriesBurned() != null ? cycling.caloriesBurned() : 0);
        entity.setAvgSpeed(cycling.avgSpeed());
        entity.setMaxSpeed(cycling.maxSpeed());
        entity.setAvgHr(cycling.avgHr());
        entity.setMaxHr(cycling.maxHr());
        applyCyclingHrZones(entity, cycling.hrZones());
        entity.setMovingTime(DurationFormat.fromHhMmSs(cycling.movingTime()));
        entity.setTotalTime(DurationFormat.fromHhMmSs(cycling.totalTime()));
        entity.setDistanceKm(cycling.distanceKm());
        entity.setElevationGain(cycling.elevationGain());
        entity.setCaloriesPerMin(cycling.caloriesPerMin());
        entity.setRouteDescription(cycling.routeDescription());
    }

    private static void applyRunning(HealthDailyLog entity, RunningSection running) {
        if (running == null) {
            clearRunning(entity);
            return;
        }

        entity.setRunningCaloriesBurned(running.caloriesBurned() != null ? running.caloriesBurned() : 0);
        entity.setRunningAvgSpeed(running.avgSpeed());
        entity.setRunningMaxSpeed(running.maxSpeed());
        entity.setRunningAvgHr(running.avgHr());
        entity.setRunningMaxHr(running.maxHr());
        applyRunningHrZones(entity, running.hrZones());
        entity.setRunningMovingTime(DurationFormat.fromHhMmSs(running.movingTime()));
        entity.setRunningTotalTime(DurationFormat.fromHhMmSs(running.totalTime()));
        entity.setRunningDistanceKm(running.distanceKm());
        entity.setRunningElevationGain(running.elevationGain());
        entity.setRunningCaloriesPerMin(running.caloriesPerMin());
        entity.setRunningRouteDescription(running.routeDescription());
    }

    private static void applyCyclingHrZones(HealthDailyLog entity, HrZonesSection zones) {
        if (zones == null) {
            entity.setHrZoneZ1(null);
            entity.setHrZoneZ2(null);
            entity.setHrZoneZ3(null);
            entity.setHrZoneZ4(null);
            entity.setHrZoneZ5(null);
            return;
        }
        entity.setHrZoneZ1(zones.z1());
        entity.setHrZoneZ2(zones.z2());
        entity.setHrZoneZ3(zones.z3());
        entity.setHrZoneZ4(zones.z4());
        entity.setHrZoneZ5(zones.z5());
    }

    private static void applyRunningHrZones(HealthDailyLog entity, HrZonesSection zones) {
        if (zones == null) {
            entity.setRunningHrZoneZ1(null);
            entity.setRunningHrZoneZ2(null);
            entity.setRunningHrZoneZ3(null);
            entity.setRunningHrZoneZ4(null);
            entity.setRunningHrZoneZ5(null);
            return;
        }
        entity.setRunningHrZoneZ1(zones.z1());
        entity.setRunningHrZoneZ2(zones.z2());
        entity.setRunningHrZoneZ3(zones.z3());
        entity.setRunningHrZoneZ4(zones.z4());
        entity.setRunningHrZoneZ5(zones.z5());
    }

    private static HrZonesSection toHrZonesSection(
        Integer z1,
        Integer z2,
        Integer z3,
        Integer z4,
        Integer z5
    ) {
        if (z1 == null && z2 == null && z3 == null && z4 == null && z5 == null) {
            return null;
        }
        return new HrZonesSection(z1, z2, z3, z4, z5);
    }

    private static CyclingSection toCyclingSection(HealthDailyLog entity) {
        if (entity.getCaloriesBurned() == 0
            && entity.getAvgSpeed() == null
            && entity.getMaxSpeed() == null
            && entity.getAvgHr() == null
            && entity.getMaxHr() == null
            && entity.getHrZoneZ1() == null
            && entity.getHrZoneZ2() == null
            && entity.getHrZoneZ3() == null
            && entity.getHrZoneZ4() == null
            && entity.getHrZoneZ5() == null
            && entity.getMovingTime() == null
            && entity.getTotalTime() == null
            && entity.getDistanceKm() == null
            && entity.getElevationGain() == null
            && entity.getCaloriesPerMin() == null
            && entity.getRouteDescription() == null) {
            return null;
        }
        return new CyclingSection(
            entity.getCaloriesBurned(),
            entity.getAvgSpeed(),
            entity.getMaxSpeed(),
            entity.getAvgHr(),
            entity.getMaxHr(),
            toHrZonesSection(
                entity.getHrZoneZ1(),
                entity.getHrZoneZ2(),
                entity.getHrZoneZ3(),
                entity.getHrZoneZ4(),
                entity.getHrZoneZ5()
            ),
            DurationFormat.toHhMmSs(entity.getMovingTime()),
            DurationFormat.toHhMmSs(entity.getTotalTime()),
            entity.getDistanceKm(),
            entity.getElevationGain(),
            entity.getCaloriesPerMin(),
            entity.getRouteDescription()
        );
    }

    private static RunningSection toRunningSection(HealthDailyLog entity) {
        int burned = entity.getRunningCaloriesBurned() != null ? entity.getRunningCaloriesBurned() : 0;
        if (burned == 0
            && entity.getRunningAvgSpeed() == null
            && entity.getRunningMaxSpeed() == null
            && entity.getRunningAvgHr() == null
            && entity.getRunningMaxHr() == null
            && entity.getRunningHrZoneZ1() == null
            && entity.getRunningHrZoneZ2() == null
            && entity.getRunningHrZoneZ3() == null
            && entity.getRunningHrZoneZ4() == null
            && entity.getRunningHrZoneZ5() == null
            && entity.getRunningMovingTime() == null
            && entity.getRunningTotalTime() == null
            && entity.getRunningDistanceKm() == null
            && entity.getRunningElevationGain() == null
            && entity.getRunningCaloriesPerMin() == null
            && entity.getRunningRouteDescription() == null) {
            return null;
        }
        return new RunningSection(
            burned,
            entity.getRunningAvgSpeed(),
            entity.getRunningMaxSpeed(),
            entity.getRunningAvgHr(),
            entity.getRunningMaxHr(),
            toHrZonesSection(
                entity.getRunningHrZoneZ1(),
                entity.getRunningHrZoneZ2(),
                entity.getRunningHrZoneZ3(),
                entity.getRunningHrZoneZ4(),
                entity.getRunningHrZoneZ5()
            ),
            DurationFormat.toHhMmSs(entity.getRunningMovingTime()),
            DurationFormat.toHhMmSs(entity.getRunningTotalTime()),
            entity.getRunningDistanceKm(),
            entity.getRunningElevationGain(),
            entity.getRunningCaloriesPerMin(),
            entity.getRunningRouteDescription()
        );
    }

    private static void clearCycling(HealthDailyLog entity) {
        entity.setCaloriesBurned(0);
        entity.setAvgSpeed(null);
        entity.setMaxSpeed(null);
        entity.setAvgHr(null);
        entity.setMaxHr(null);
        entity.setHrZoneZ1(null);
        entity.setHrZoneZ2(null);
        entity.setHrZoneZ3(null);
        entity.setHrZoneZ4(null);
        entity.setHrZoneZ5(null);
        entity.setMovingTime(null);
        entity.setTotalTime(null);
        entity.setDistanceKm(null);
        entity.setElevationGain(null);
        entity.setCaloriesPerMin(null);
        entity.setRouteDescription(null);
    }

    private static void clearRunning(HealthDailyLog entity) {
        entity.setRunningCaloriesBurned(0);
        entity.setRunningAvgSpeed(null);
        entity.setRunningMaxSpeed(null);
        entity.setRunningAvgHr(null);
        entity.setRunningMaxHr(null);
        entity.setRunningHrZoneZ1(null);
        entity.setRunningHrZoneZ2(null);
        entity.setRunningHrZoneZ3(null);
        entity.setRunningHrZoneZ4(null);
        entity.setRunningHrZoneZ5(null);
        entity.setRunningMovingTime(null);
        entity.setRunningTotalTime(null);
        entity.setRunningDistanceKm(null);
        entity.setRunningElevationGain(null);
        entity.setRunningCaloriesPerMin(null);
        entity.setRunningRouteDescription(null);
    }
}
