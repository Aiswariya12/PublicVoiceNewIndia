package com.newindia.analytics;

import com.newindia.analytics.dto.DashboardStatsResponse;
import com.newindia.analytics.dto.HistoricalStatsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    public Map<String, Object> getSummary(
        @RequestParam(value = "locationId", required = false) Long locationId
    ) {
        DashboardStatsResponse d = analyticsService.getDashboardStats(locationId);
        Map<String, Object> map = new HashMap<>();
        map.put("totalReported", d.totalReported());
        map.put("verified", d.verified());
        map.put("inProgress", d.inProgress());
        map.put("pending", d.pending());
        map.put("rejected", d.rejected());
        map.put("resolvedByGovt", d.resolvedByGovt());
        map.put("resolvedByCommunity", d.resolvedByCommunity());
        map.put("totalResolved", d.totalResolved());
        map.put("resolutionRate", d.resolutionRate());
        map.put("avgResolutionDays", d.avgResolutionDays());
        return map;
    }

    @GetMapping("/dashboard")
    public DashboardStatsResponse getDashboard(
        @RequestParam(value = "locationId", required = false) Long locationId
    ) {
        return analyticsService.getDashboardStats(locationId);
    }

    @GetMapping("/historical")
    public HistoricalStatsResponse getHistorical(
        @RequestParam(value = "locationId", required = false) Long locationId,
        @RequestParam(value = "years", defaultValue = "5") int years
    ) {
        return analyticsService.getHistoricalStats(locationId, years);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(
        @RequestParam(value = "locationId", required = false) Long locationId,
        @RequestParam(value = "years", defaultValue = "5") int years
    ) {
        String csv = analyticsService.buildCsvReport(locationId, years);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"publicvoice-performance-report.csv\"")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv);
    }
}
