package com.newindia.issue.dto;

import com.newindia.issue.IssuePriority;

public record VerifyIssueRequest(
    Boolean verified,
    String notes,
    Long departmentId,
    IssuePriority priority,
    Boolean evidenceRecordVerified
) {}
