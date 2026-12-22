package com.newindia.community.dto;

import java.time.LocalDateTime;

public record CommunityGroupResponse(
    Long id,
    String name,
    String registrationNumber,
    String description,
    Long locationId,
    String locationName,
    String leaderName,
    Integer activeVolunteers,
    String contactEmail,
    Boolean verified,
    long adoptedProjects,
    long completedProjects,
    LocalDateTime createdAt
) {}
