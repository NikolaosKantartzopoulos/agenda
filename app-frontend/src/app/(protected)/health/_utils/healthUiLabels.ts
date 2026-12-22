import { translate as tr } from '@/i18n/translate';
import type { RouteAggregateMode } from './routeAggregateMode';
/** Titles, sections, and chart labels — emojis on navigational copy, not form fields. */

/** Subnav items use MUI startIcon — labels stay text-only. */
export const healthSubnavLabels = {
    get logs() { return tr("Logs"); },
    get cycling() { return tr("Cycling"); },
    get running() { return tr("Running"); },
    get graphs() { return tr("Graphs"); },
    get meals() { return tr("Meals"); },
    get settings() { return tr("Settings"); },
    get newEntry() { return tr("New"); },
} as const;

export const healthPageTitles = {
    logs: '',
    get graphs() { return tr("📈 Health graphs"); },
    get cycling() { return tr("🚴 Cycling"); },
    get running() { return tr("🏃 Running"); },
    get meals() { return tr("Meals"); },
    get settings() { return tr("Health settings"); },
    get createLog() { return tr("New health log"); },
    get newLogLlm() { return tr("Create log from LLM"); },
    get newLogMeals() { return tr("Create log from meals"); },
    get newLogBike() { return tr("Create a bike ride"); },
    get newLogRun() { return tr("Create a run"); },
    get newLogJson() { return tr("Advanced JSON"); },
    get newLogHrZones() { return tr("Heart rate zones"); },
    editLog: (logDate: string) => tr("Edit {0}", [logDate]),
    editHrZones: (logDate: string) => tr("Heart rate zones · {0}", [logDate]),
} as const;

export const healthSections = {
    get diet() { return tr("🍽️ Diet"); },
    get cycling() { return tr("🚴 Cycling"); },
    get running() { return tr("🏃 Running"); },
    get hrZonesMoving() { return tr("💓 Heart rate zones (% of moving time)"); },
    get yourTargets() { return tr("🎯 Your targets"); },
    get macroRanges() { return tr("🎨 Macro ranges (color coding)"); },
    get editMacroJson() { return tr("📝 Edit macro ranges (JSON)"); },
    get hrZoneBpm() { return tr("💓 Heart rate zones (BPM)"); },
    get summary() { return tr("📊 Summary"); },
} as const;

export const healthHints = {
    get targets() { return tr("Maintenance calories and fiber goal used for daily tracking and color hints on the logs table."); },
    get macroRanges() { return tr("Tier bands by calories consumed. Fat, protein, carbs, and fiber are colored against the matching tier."); },
    graphsRange: (days: number, maintenance: number) =>
        tr("📅 {0} {1} · 🎯 maintenance {2} kcal", [days, days === 1 ? tr("day") : tr("days"), maintenance]),
    targetFooter: (maintenance: number, fiber: number) =>
        tr("🎯 Target: {0} kcal · 🌾 {1}g fiber", [maintenance, fiber]),
    calorieTier: (name: string, min: number, max: number) =>
        tr("📊 Calorie tier: {0} ({1}–{2} kcal)", [name, min, max]),
    get macrosPctNote() { return tr("% of optimal target (midpoint of tier band)"); },
} as const;

export const healthColumnLabels = {
    get date() { return tr("📅 Date"); },
    get weight() { return tr("⚖️ Weight"); },
    get consumed() { return tr("🍽️ Consumed"); },
    get burned() { return tr("🔥 Burned"); },
    get net() { return tr("📊 Net"); },
    get balance() { return tr("➖ Balance"); },
    get fat() { return tr("🥑 Fat"); },
    get protein() { return tr("🥩 Protein"); },
    get carbs() { return `🍞 ${tr("Carbs (short)")}`; },
    get fiber() { return `🌾 ${tr("Fiber (short)")}`; },
    z1: '💙 Z1',
    z2: '💚 Z2',
    z3: '💛 Z3',
    z4: '🧡 Z4',
    z5: '❤️ Z5',
    get avgSpeed() { return tr("🚴 Avg S"); },
    get maxSpeed() { return tr("⚡ Max S"); },
    get avgHr() { return tr("💓 Avg HR"); },
    get maxHr() { return tr("❤️‍🔥 Max HR"); },
    get moving() { return tr("⏱️ Moving"); },
    get total() { return tr("⏳ Total"); },
    get distanceKm() { return tr("📏 km"); },
    get elevation() { return tr("⛰️ Elev."); },
    get caloriesPerMin() { return tr("🔥 Cal/min"); },
    get route() { return tr("🗺️ Route"); },
    get actions() { return tr("Actions"); },
} as const;

export const healthChartLabels = {
    get macrosGrams() { return tr("🥗 Macros (grams)"); },
    get macrosPct() { return tr("📊 Macros (%)"); },
    get calories() { return tr("🔥 Calories"); },
} as const;

export const healthGraphLabels = {
    get calories() { return tr("🔥 Calories"); },
    get caloriesSub() { return tr("Consumed, burned, and net vs maintenance target"); },
    get balance() { return tr("➖ Balance"); },
    get balanceSub() { return tr("Net intake minus maintenance (bar colors match the logs table)"); },
    get balanceTrend() { return tr("📈 Balance trend"); },
    get weight() { return tr("⚖️ Weight"); },
    get macros() { return tr("🥗 Macros"); },
    get macrosSub() { return tr("Daily fat, protein, and carbs (grams)"); },
    get fiber() { return tr("🌾 Fiber"); },
    fiberSub: (targetFiber: number) => tr("Target: {0} g", [targetFiber]),
    get cyclingDistance() { return tr("🚴 Cycling — distance & elevation"); },
    get heartRate() { return tr("💓 Heart rate (rides)"); },
    get hrZones() { return tr("💓 HR zones (% of ride)"); },
    get hrZonesSub() { return tr("Stacked share per day with a ride"); },
    get rideIntensity() { return tr("⚡ Ride duration & intensity"); },
    get rideIntensitySub() { return tr("Moving time and calories per minute"); },
    get runningDistance() { return tr("🏃 Running — distance & elevation"); },
    get heartRateRuns() { return tr("💓 Heart rate (runs)"); },
    get hrZonesRun() { return tr("💓 HR zones (% of run)"); },
    get hrZonesRunSub() { return tr("Stacked share per day with a run"); },
    get runIntensity() { return tr("⚡ Run duration & intensity"); },
    get runIntensitySub() { return tr("Moving time and calories per minute"); },
    get emptyRange() { return tr("📭 No health logs in this date range. Adjust the range or add entries from the logs page."); },
} as const;

/** Short labels for health log mobile metric chips (emoji + abbreviation). */
export const healthMobileMetricLabels = {
    get net() { return tr("📊 Net"); },
    get balance() { return tr("➖ Bal"); },
    get fat() { return tr("🥑 Fat"); },
    get protein() { return tr("🥩 Pro"); },
    get carbs() { return tr("🍞 Carb"); },
    get fiber() { return tr("🌾 Fib"); },
    get weight() { return tr("⚖️ Wt"); },
} as const;

export const healthDietStatLabels = {
    get logs() { return tr("📋 Logs"); },
    get avgConsumed() { return tr("🍽️ Avg cons."); },
    get avgBurned() { return tr("🔥 Avg burned"); },
    get avgNet() { return tr("📊 Avg net"); },
    get avgBalance() { return tr("➖ Avg balance"); },
    get avgWeight() { return tr("⚖️ Avg weight"); },
    get avgFat() { return tr("🥑 Avg fat"); },
    get avgProtein() { return tr("🥩 Avg protein"); },
    get avgCarbs() { return tr("🍞 Avg carbs"); },
    get avgFiber() { return tr("🌾 Avg fiber"); },
} as const;

export const healthRouteAggregateLabels = {
    get median() { return tr("Median"); },
    get avg() { return tr("Average"); },
} as const;

export const healthRoutesByTimeLabels = {
    get pageTitle() { return tr("⏳ Routes by time"); },
    get button() { return tr("Cycling"); },
    get minMax() { return tr("min – max"); },
    get empty() { return tr("No routes with total time in this date range."); },
    get backToCycling() { return tr("Back to cycling"); },
} as const;

export function routesByTimeSubtitle(mode: RouteAggregateMode): string {
    if (mode === 'median') {
        return tr("Sorted shortest to longest median total ride time — pick a route that fits your window.");
    }
    return tr("Sorted shortest to longest average total ride time — pick a route that fits your window.");
}

export function routesByTimeTotalLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("Median total time") : tr("Avg total time");
}

export function routesByTimeKcalLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("🔥 Median kcal burned") : tr("🔥 Avg kcal burned");
}

export const healthRunningRoutesByTimeLabels = {
    get pageTitle() { return tr("⏳ Routes by time"); },
    get button() { return tr("Running"); },
    get minMax() { return tr("min – max"); },
    get empty() { return tr("No routes with total time in this date range."); },
    get backToCycling() { return tr("Back to running"); },
} as const;

export function runningRoutesByTimeSubtitle(mode: RouteAggregateMode): string {
    if (mode === 'median') {
        return tr("Sorted shortest to longest median total run time — pick a route that fits your window.");
    }
    return tr("Sorted shortest to longest average total run time — pick a route that fits your window.");
}

export function runningRoutesByTimeTotalLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("Median total time") : tr("Avg total time");
}

export function runningRoutesByTimeKcalLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("🔥 Median kcal burned") : tr("🔥 Avg kcal burned");
}

export function runningRoutesByTimeCalMinLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("🔥 Median cal/min") : tr("🔥 Avg cal/min");
}

export function routesByTimeCalMinLabel(mode: RouteAggregateMode): string {
    return mode === 'median' ? tr("🔥 Median cal/min") : tr("🔥 Avg cal/min");
}

export const healthRouteStatLabels = {
    get pageTitle() { return tr("🗺️ Route"); },
    get rides() { return tr("🚴 Rides"); },
    get dateRange() { return tr("📅 Date range"); },
    get totalKm() { return tr("📏 Total km"); },
    get totalElevation() { return tr("⛰️ Total elevation"); },
    get totalKcal() { return tr("🔥 Total kcal"); },
    get totalMoving() { return tr("⏱️ Total moving"); },
    get totalTime() { return tr("⏳ Total time"); },
    get history() { return tr("📋 Ride history"); },
    get rideActions() { return tr("Ride actions"); },
    get copyRideToToday() { return tr("Copy ride to today"); },
    get rideCopied() { return tr("Ride copied to today"); },
    get rideCopyFailed() { return tr("Could not copy ride"); },
    get rideRemoved() { return tr("Bike ride removed"); },
    get rideRemoveFailed() { return tr("Could not remove bike ride"); },
    get backToCycling() { return tr("Back to cycling"); },
    get graphs() { return tr("Graphs"); },
} as const;

export const healthRouteGraphLabels = {
    get pageTitle() { return tr("📈 Route graphs"); },
    get backToRoute() { return tr("Back to route"); },
    ridesHint: (n: number) =>
        tr("{0} {1} on this route · click a point to open that day", [n, n === 1 ? tr("ride") : tr("rides")]),
    get time() { return tr("⏱️ Ride time"); },
    get timeSub() { return tr("Moving and total time — the main same-route performance trend"); },
    get timeDelta() { return tr("🏁 Time vs reference"); },
    timeDeltaSub: (mode: RouteAggregateMode) =>
        tr("Minutes faster (green) or slower (red) than {0} moving time", [mode]),
    get speed() { return tr("🚴 Speed"); },
    get speedSub() { return tr("Average and max speed on this route"); },
    get heartRate() { return tr("💓 Heart rate"); },
    get heartRateSub() { return tr("Avg HR point color matches your zone BPM settings"); },
    get hrZones() { return tr("💓 HR zones"); },
    get hrZonesSub() { return tr("Share of moving time per ride"); },
    get calMin() { return tr("⚡ Intensity (cal/min)"); },
    get calMinSub() { return tr("Calories burned per minute of moving time"); },
    get hrVsSpeed() { return tr("🎯 HR vs speed"); },
    get hrVsSpeedSub() { return tr("Each point is a ride; darker = more recent"); },
    get movingStopped() { return tr("⏸️ Moving vs stopped"); },
    get movingStoppedSub() { return tr("Stopped time is total minus moving"); },
    get movingRatio() { return tr("📊 Moving ratio"); },
    get movingRatioSub() { return tr("Moving time as a share of total time"); },
    get calories() { return tr("🔥 Calories burned"); },
    get caloriesSub() { return tr("Per ride and cumulative for this route"); },
    get distanceElev() { return tr("📏 Distance & elevation"); },
    get distanceElevSub() { return tr("Should stay flat on a repeated route — spikes often mean GPS or a detour"); },
    get frequency() { return tr("📅 Ride frequency"); },
    get frequencySub() { return tr("How often you rode this route each month"); },
    get cumulative() { return tr("📈 Cumulative distance & elevation"); },
    get cumulativeSub() { return tr("Lifetime total on this route"); },
    get zoneMix() { return tr("💓 Average zone mix"); },
    get zoneMixSub() { return tr("Mean Z1–Z5 share across rides with zone data"); },
    get histogram() { return tr("📊 Moving time spread"); },
    get histogramSub() { return tr("How often you finish in each time bucket"); },
    get emptyTimed() { return tr("No timed rides for this route."); },
    get emptyHr() { return tr("No heart-rate data for this route."); },
    get emptyZones() { return tr("No zone breakdown for this route."); },
    get emptySpeed() { return tr("No speed data for this route."); },
    get emptyCalories() { return tr("No calorie data for this route."); },
    get emptyDistance() { return tr("No distance or elevation for this route."); },
    get emptyScatter() { return tr("Need rides with both average speed and average HR."); },
    get emptyHistogram() { return tr("Need at least two timed rides."); },
} as const;

export function routeStatDistanceSpan(_mode: RouteAggregateMode): string {
    return tr("📏 Distance (km)");
}

export function routeStatElevationSpan(_mode: RouteAggregateMode): string {
    return tr("⛰️ Elevation (m)");
}

export function routeStatAvgSpeedSpan(_mode: RouteAggregateMode): string {
    return tr("🚴 Avg speed (km/h)");
}

export function routeStatMaxSpeedSpan(_mode: RouteAggregateMode): string {
    return tr("⚡ Max speed (km/h)");
}

export function routeStatAvgHrSpan(_mode: RouteAggregateMode): string {
    return tr("💓 Avg HR (bpm)");
}

export function routeStatMaxHrSpan(_mode: RouteAggregateMode): string {
    return tr("❤️‍🔥 Max HR (bpm)");
}

export function routeStatKcalSpan(_mode: RouteAggregateMode): string {
    return tr("🔥 Kcal (kcal)");
}

export function routeStatCalMinSpan(_mode: RouteAggregateMode): string {
    return tr("🔥 Cal/min (kcal/min)");
}

export function routeStatMovingSpan(_mode: RouteAggregateMode): string {
    return tr("⏱️ Moving (hh:mm:ss)");
}

export function routeStatTotalTimeSpan(_mode: RouteAggregateMode): string {
    return tr("⏳ Total (hh:mm:ss)");
}

export const healthRunningRouteStatLabels = {
    get pageTitle() { return tr("🗺️ Route"); },
    get rides() { return tr("🏃 Runs"); },
    get dateRange() { return tr("📅 Date range"); },
    get totalKm() { return tr("📏 Total km"); },
    get totalElevation() { return tr("⛰️ Total elevation"); },
    get totalKcal() { return tr("🔥 Total kcal"); },
    get totalMoving() { return tr("⏱️ Total moving"); },
    get totalTime() { return tr("⏳ Total time"); },
    get history() { return tr("📋 Run history"); },
    get rideActions() { return tr("Run actions"); },
    get copyRideToToday() { return tr("Copy run to today"); },
    get rideCopied() { return tr("Run copied to today"); },
    get rideCopyFailed() { return tr("Could not copy run"); },
    get rideRemoved() { return tr("Run removed"); },
    get rideRemoveFailed() { return tr("Could not remove run"); },
    get backToCycling() { return tr("Back to running"); },
    get graphs() { return tr("Graphs"); },
} as const;

export const healthRunningRouteGraphLabels = {
    get pageTitle() { return tr("📈 Route graphs"); },
    get backToRoute() { return tr("Back to route"); },
    ridesHint: (n: number) =>
        tr("{0} {1} on this route · click a point to open that day", [n, n === 1 ? tr("run") : tr("runs")]),
    get time() { return tr("⏱️ Run time"); },
    get timeSub() { return tr("Moving and total time — the main same-route performance trend"); },
    get timeDelta() { return tr("🏁 Time vs reference"); },
    timeDeltaSub: (mode: RouteAggregateMode) =>
        tr("Minutes faster (green) or slower (red) than {0} moving time", [mode]),
    get speed() { return tr("🏃 Speed"); },
    get speedSub() { return tr("Average and max speed on this route"); },
    get heartRate() { return tr("💓 Heart rate"); },
    get heartRateSub() { return tr("Avg HR point color matches your zone BPM settings"); },
    get hrZones() { return tr("💓 HR zones"); },
    get hrZonesSub() { return tr("Share of moving time per run"); },
    get calMin() { return tr("⚡ Intensity (cal/min)"); },
    get calMinSub() { return tr("Calories burned per minute of moving time"); },
    get hrVsSpeed() { return tr("🎯 HR vs speed"); },
    get hrVsSpeedSub() { return tr("Each point is a run; darker = more recent"); },
    get movingStopped() { return tr("⏸️ Moving vs stopped"); },
    get movingStoppedSub() { return tr("Stopped time is total minus moving"); },
    get movingRatio() { return tr("📊 Moving ratio"); },
    get movingRatioSub() { return tr("Moving time as a share of total time"); },
    get calories() { return tr("🔥 Calories burned"); },
    get caloriesSub() { return tr("Per run and cumulative for this route"); },
    get distanceElev() { return tr("📏 Distance & elevation"); },
    get distanceElevSub() { return tr("Should stay flat on a repeated route — spikes often mean GPS or a detour"); },
    get frequency() { return tr("📅 Run frequency"); },
    get frequencySub() { return tr("How often you ran this route each month"); },
    get cumulative() { return tr("📈 Cumulative distance & elevation"); },
    get cumulativeSub() { return tr("Lifetime total on this route"); },
    get zoneMix() { return tr("💓 Average zone mix"); },
    get zoneMixSub() { return tr("Mean Z1–Z5 share across runs with zone data"); },
    get histogram() { return tr("📊 Moving time spread"); },
    get histogramSub() { return tr("How often you finish in each time bucket"); },
    get emptyTimed() { return tr("No timed runs for this route."); },
    get emptyHr() { return tr("No heart-rate data for this route."); },
    get emptyZones() { return tr("No zone breakdown for this route."); },
    get emptySpeed() { return tr("No speed data for this route."); },
    get emptyCalories() { return tr("No calorie data for this route."); },
    get emptyDistance() { return tr("No distance or elevation for this route."); },
    get emptyScatter() { return tr("Need runs with both average speed and average HR."); },
    get emptyHistogram() { return tr("Need at least two timed runs."); },
} as const;

export const healthRunningStatLabels = {
    get rides() { return tr("🏃 Runs"); },
    get totalKcal() { return tr("🔥 Total kcal burned"); },
    get totalKm() { return tr("📏 Total km"); },
    get totalElevation() { return tr("⛰️ Total elevation"); },
    get movingTime() { return tr("⏱️ Moving time"); },
    get totalTime() { return tr("⏳ Total time"); },
    get avgSpeed() { return tr("⚡ Avg speed"); },
    get avgHr() { return tr("💓 Avg HR"); },
    get avgCalMin() { return tr("🔥 Avg cal/min"); },
} as const;

export const healthCyclingStatLabels = {
    get rides() { return tr("🚴 Rides"); },
    get totalKcal() { return tr("🔥 Total kcal burned"); },
    get totalKm() { return tr("📏 Total km"); },
    get totalElevation() { return tr("⛰️ Total elevation"); },
    get movingTime() { return tr("⏱️ Moving time"); },
    get totalTime() { return tr("⏳ Total time"); },
    get avgSpeed() { return tr("⚡ Avg speed"); },
    get avgHr() { return tr("💓 Avg HR"); },
    get avgCalMin() { return tr("🔥 Avg cal/min"); },
} as const;

export const healthActions = {
    get terribleDay() { return tr("Terrible"); },
    get badDay() { return tr("Bad"); },
    get balancedDay() { return tr("Balanced"); },
    get goodDay() { return tr("Good"); },
    get excellentDay() { return tr("Excellent"); },
    get bikeMetrics() { return tr("Bike metrics"); },
    get copyRangeJson() { return tr("Copy JSON"); },
    get copySettingsJson() { return tr("Copy settings JSON"); },
    get deleteEntry() { return tr("Delete entry?"); },
    get addMeals() { return tr("Add meals"); },
    get emptyMeals() { return tr("Empty meals"); },
    get emptyMealsConfirm() { return tr("Clear meals?"); },
    get setWeight() { return tr("Set weight"); },
    get setWeightTitle() { return tr("Set weight"); },
    get addBike() { return tr("Add bike"); },
    get updateBike() { return tr("Update bike"); },
    get deleteBike() { return tr("Delete bike"); },
    get deleteBikeConfirm() { return tr("Remove bike ride?"); },
    get addRun() { return tr("Add run"); },
    get updateRun() { return tr("Update run"); },
    get deleteRun() { return tr("Delete run"); },
    get deleteRunConfirm() { return tr("Remove run?"); },
    get fillHrZones() { return tr("Fill zones"); },
    get updateHrZones() { return tr("Update zones"); },
} as const;
