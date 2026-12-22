package com.newindia.location;

import com.newindia.location.dto.LocationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor
public class LocationController {

    private final LocationService locationService;

    @GetMapping
    public List<LocationResponse> getAll() {
        return locationService.getAllLocations();
    }

    @GetMapping("/{id}")
    public LocationResponse getById(@PathVariable Long id) {
        return locationService.getById(id);
    }

    @GetMapping("/search")
    public List<LocationResponse> search(@RequestParam(value = "q", defaultValue = "") String query) {
        return locationService.search(query);
    }

    @GetMapping("/nearby")
    public List<LocationResponse> nearby(
        @RequestParam("lat") double lat,
        @RequestParam("lng") double lng,
        @RequestParam(value = "radiusKm", defaultValue = "100") double radiusKm
    ) {
        return locationService.findNearby(lat, lng, radiusKm);
    }
}
