package gr.rtlan.schedule.finances.service;

public record UserSpendReportKey(
    String username,
    String catId,
    String catName,
    String subId,
    String subName
) {
}
