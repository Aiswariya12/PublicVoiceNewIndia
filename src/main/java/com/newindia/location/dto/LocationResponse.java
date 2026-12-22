package com.newindia.location.dto;

import java.util.List;

public record LocationResponse(
    Long id,
    String name,
    String district,
    String state,
    String block,
    String locationType,
    String pinCode,
    String lgdCode,
    Double latitude,
    Double longitude,
    String matchedAlias,
    List<String> aliases,
    Double distanceKm,
    String administrationLabel,
    String tenurePeriod,
    Boolean recordsVerified
) {}
