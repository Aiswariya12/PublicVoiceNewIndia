package com.newindia.community.dto;

public record CommunityProgressRequest(
    String progressNotes,
    Integer volunteerCount
) {}
