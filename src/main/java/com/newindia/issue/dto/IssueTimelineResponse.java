package com.newindia.issue.dto;

import com.newindia.issue.IssueStatus;
import java.time.LocalDateTime;

public record IssueTimelineResponse(
    Long id,
    IssueStatus previousStatus,
    IssueStatus status,
    String actionType,
    String notes,
    String actionByName,
    String actionByRole,
    LocalDateTime timestamp
) {}
