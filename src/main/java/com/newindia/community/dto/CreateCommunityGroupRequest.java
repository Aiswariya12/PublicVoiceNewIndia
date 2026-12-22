package com.newindia.community.dto;

public record CreateCommunityGroupRequest(
    String name,
    String registrationNumber,
    String description,
    Long locationId,
    Integer activeVolunteers,
    String contactEmail
) {}
