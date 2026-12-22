package com.newindia.community.dto;

import java.time.LocalDateTime;

public record CommunityProjectResponse(
    Long id,
    Long issueId,
    String issueCode,
    String issueTitle,
    String issueStatus,
    String locationName,
    Long groupId,
    String groupName,
    String status,
    Integer volunteerCount,
    String progressNotes,
    LocalDateTime startedAt,
    LocalDateTime completedAt,
    LocalDateTime updatedAt
) {}
