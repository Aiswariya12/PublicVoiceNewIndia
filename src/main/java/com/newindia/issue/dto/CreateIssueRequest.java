package com.newindia.issue.dto;

import com.newindia.issue.IssueCategory;
import com.newindia.issue.IssuePriority;

public record CreateIssueRequest(
    String title,
    String description,
    IssueCategory category,
    Long locationId,
    Double latitude,
    Double longitude,
    IssuePriority priority,
    Long departmentId
) {}
