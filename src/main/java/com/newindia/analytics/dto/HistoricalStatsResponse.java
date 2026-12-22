package com.newindia.analytics.dto;

import java.util.List;

public record HistoricalStatsResponse(
    Long locationId,
    String locationName,
    int yearsCount,
    List<HistoricalYearStat> yearlyStats,
    double overallAvgResolutionDays,
    String aiTrendSummary,
    String recordsNote
) {}
