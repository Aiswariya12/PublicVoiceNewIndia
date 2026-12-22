package com.newindia.issue.dto;

import java.util.List;

public record IssueDetailResponse(
    IssueResponse issue,
    List<IssueTimelineResponse> timeline,
    List<IssueMediaResponse> media,
    List<IssueCommentResponse> comments
) {}
