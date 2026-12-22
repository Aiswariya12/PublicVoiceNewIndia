package com.newindia.issue.dto;

import java.time.LocalDateTime;

public record IssueCommentResponse(
    Long id,
    String authorName,
    String authorRole,
    String content,
    LocalDateTime createdAt
) {}
