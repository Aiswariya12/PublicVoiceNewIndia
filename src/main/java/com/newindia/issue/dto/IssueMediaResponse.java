package com.newindia.issue.dto;

import java.time.LocalDateTime;

public record IssueMediaResponse(
    Long id,
    String fileUrl,
    String mediaType,
    String originalFileName,
    Long fileSize,
    String uploadedByName,
    LocalDateTime uploadedAt
) {}
