package com.newindia.location;

import com.newindia.common.exception.ResourceNotFoundException;
import com.newindia.location.dto.LocationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class LocationService {

    private final LocationRepository locationRepository;
    private final LocationAliasRepository locationAliasRepository;

    public List<LocationResponse> search(String query) {
        String q = query == null ? "" : query.trim();
        Map<Long, LocationResponse> results = new LinkedHashMap<>();

        if (q.isEmpty()) {
            for (Location loc : locationRepository.findAll()) {
                results.put(loc.getId(), toResponse(loc, null, null));
            }
            return new ArrayList<>(results.values());
        }

        // 1. Canonical search across name, district, state, block, PIN code, LGD code
        for (Location loc : locationRepository.searchAllFields(q)) {
            results.putIfAbsent(loc.getId(), toResponse(loc, null, null));
        }

        // 2. Alias search (e.g. "Berhampur" -> canonical "Brahmapur")
        for (LocationAlias alias : locationAliasRepository.findByAliasNameContainingIgnoreCase(q)) {
            Location loc = alias.getLocation();
            results.putIfAbsent(loc.getId(), toResponse(loc, alias.getAliasName(), null));
        }

        return new ArrayList<>(results.values());
    }

    public List<LocationResponse> getAllLocations() {
        return locationRepository.findAll().stream()
            .sorted(Comparator.comparing(Location::getName))
            .map(loc -> toResponse(loc, null, null))
            .toList();
    }

    public LocationResponse getById(Long id) {
        Location loc = locationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Location not found"));
        return toResponse(loc, null, null);
    }

    public List<LocationResponse> findNearby(double lat, double lng, double maxKm) {
        List<LocationResponse> list = new ArrayList<>();
        for (Location loc : locationRepository.findAll()) {
            if (loc.getLatitude() == null || loc.getLongitude() == null) continue;
            double dist = haversineKm(lat, lng, loc.getLatitude(), loc.getLongitude());
            if (maxKm <= 0 || dist <= maxKm) {
                double rounded = Math.round(dist * 100.0) / 100.0;
                list.add(toResponse(loc, null, rounded));
            }
        }
        list.sort(Comparator.comparingDouble(r -> r.distanceKm() == null ? Double.MAX_VALUE : r.distanceKm()));
        if (list.isEmpty()) {
            // Always return closest few so GPS UX never shows blank
            return locationRepository.findAll().stream()
                .filter(l -> l.getLatitude() != null && l.getLongitude() != null)
                .map(l -> toResponse(l, null, Math.round(haversineKm(lat, lng, l.getLatitude(), l.getLongitude()) * 100.0) / 100.0))
                .sorted(Comparator.comparingDouble(LocationResponse::distanceKm))
                .limit(5)
                .toList();
        }
        return list.stream().limit(10).toList();
    }

    private LocationResponse toResponse(Location loc, String matchedAlias, Double distanceKm) {
        List<String> aliases = locationAliasRepository.findByLocationId(loc.getId()).stream()
            .map(LocationAlias::getAliasName)
            .toList();
        return new LocationResponse(
            loc.getId(),
            loc.getName(),
            loc.getDistrict(),
            loc.getState(),
            loc.getBlock(),
            loc.getLocationType(),
            loc.getPinCode(),
            loc.getLgdCode(),
            loc.getLatitude(),
            loc.getLongitude(),
            matchedAlias,
            aliases,
            distanceKm,
            loc.getAdministrationLabel(),
            loc.getTenurePeriod(),
            loc.getRecordsVerified()
        );
    }

    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
