package com.newindia.analytics.dto;

public record HistoricalYearStat(
    int year,
    long reported,
    long govtResolved,
    long communityResolved,
    long pending,
    double avgResolutionDays
) {}
