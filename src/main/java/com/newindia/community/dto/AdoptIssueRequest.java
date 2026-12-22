package com.newindia.community.dto;

public record AdoptIssueRequest(
    Long groupId,
    Integer volunteerCount,
    String progressNotes
) {}
