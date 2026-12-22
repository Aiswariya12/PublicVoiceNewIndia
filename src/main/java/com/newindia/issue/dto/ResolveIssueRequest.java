package com.newindia.issue.dto;

import com.newindia.issue.ResolutionSource;

public record ResolveIssueRequest(
    ResolutionSource resolutionSource,
    String resolutionNotes,
    Long departmentId,
    Boolean evidenceRecordVerified,
    String administrationLabel,
    String tenurePeriod
) {}
