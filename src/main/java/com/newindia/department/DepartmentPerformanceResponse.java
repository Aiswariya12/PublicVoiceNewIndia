package com.newindia.department;

public record DepartmentPerformanceResponse(
    Long id,
    String name,
    String code,
    String description,
    String nodalOfficer,
    String contactEmail,
    String contactPhone,
    Integer slaHours,
    long totalAssigned,
    long resolved,
    long inProgress,
    long pending,
    int resolutionRate,
    double avgResolutionDays
) {}
