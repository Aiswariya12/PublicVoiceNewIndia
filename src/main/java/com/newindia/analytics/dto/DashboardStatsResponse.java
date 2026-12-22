package com.newindia.analytics.dto;

import com.newindia.department.DepartmentPerformanceResponse;
import com.newindia.issue.dto.IssueTimelineResponse;
import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
    Long locationId,
    String locationName,
    long totalReported,
    long verified,
    long inProgress,
    long pending,
    long rejected,
    long resolvedByGovt,
    long resolvedByCommunity,
    long totalResolved,
    int resolutionRate,
    double avgResolutionDays,
    Map<String, Long> categoryBreakdown,
    List<DepartmentPerformanceResponse> departmentPerformance,
    List<IssueTimelineResponse> recentActivity,
    String aiSummary,
    String recordsNote
) {}
