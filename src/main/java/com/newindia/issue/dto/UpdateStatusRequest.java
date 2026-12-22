package com.newindia.issue.dto;

import com.newindia.issue.IssueStatus;
import com.newindia.issue.ResolutionSource;

public record UpdateStatusRequest(
    IssueStatus status,
    String notes,
    Long departmentId,
    ResolutionSource resolutionSource
) {}
