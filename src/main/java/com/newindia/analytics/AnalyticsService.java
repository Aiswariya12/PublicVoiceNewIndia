package com.newindia.analytics;

import com.newindia.ai.AiAssistanceService;
import com.newindia.analytics.dto.*;
import com.newindia.department.DepartmentPerformanceResponse;
import com.newindia.department.DepartmentService;
import com.newindia.issue.*;
import com.newindia.issue.dto.IssueTimelineResponse;
import com.newindia.location.Location;
import com.newindia.location.LocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final IssueRepository issueRepository;
    private final IssueTimelineRepository timelineRepository;
    private final LocationRepository locationRepository;
    private final DepartmentService departmentService;
    private final IssueService issueService;
    private final AiAssistanceService aiService;

    public DashboardStatsResponse getDashboardStats(Long locationId) {
        List<Issue> issues = locationId != null
            ? issueRepository.findByLocationIdOrderByReportedAtDesc(locationId)
            : issueRepository.findAll();

        String locName = "All India";
        if (locationId != null) {
            locName = locationRepository.findById(locationId)
                .map(Location::getName)
                .orElse("Selected Location");
        }

        long total = issues.size();
        long verified = issues.stream().filter(i -> i.getStatus() == IssueStatus.VERIFIED).count();
        long inProgress = issues.stream().filter(i -> i.getStatus() == IssueStatus.IN_PROGRESS).count();
        long pending = issues.stream().filter(i -> i.getStatus() == IssueStatus.PENDING).count();
        long rejected = issues.stream().filter(i -> i.getStatus() == IssueStatus.REJECTED).count();
        long resolvedGovt = issues.stream().filter(i -> i.getResolutionSource() == ResolutionSource.GOVERNMENT_RESOLVED && i.getStatus() == IssueStatus.RESOLVED).count();
        long resolvedCommunity = issues.stream().filter(i -> i.getResolutionSource() == ResolutionSource.COMMUNITY_RESOLVED && i.getStatus() == IssueStatus.RESOLVED).count();
        long totalResolved = resolvedGovt + resolvedCommunity;
        int resolutionRate = total == 0 ? 0 : (int) Math.round((totalResolved * 100.0) / total);

        double avgDays = issues.stream()
            .filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getReportedAt() != null && i.getResolvedAt() != null)
            .mapToDouble(i -> Math.max(0.1, Duration.between(i.getReportedAt(), i.getResolvedAt()).toHours() / 24.0))
            .average()
            .orElse(0.0);
        double roundedAvg = Math.round(avgDays * 10.0) / 10.0;

        Map<String, Long> categoryBreakdown = new LinkedHashMap<>();
        for (IssueCategory cat : IssueCategory.values()) {
            long c = issues.stream().filter(i -> i.getCategory() == cat).count();
            categoryBreakdown.put(cat.name(), c);
        }

        List<DepartmentPerformanceResponse> deptPerf = departmentService.getAllWithPerformance(locationId);

        List<IssueTimelineResponse> recentActivity = timelineRepository.findTop20ByOrderByTimestampDesc().stream()
            .filter(t -> locationId == null || (t.getIssue().getLocation() != null && t.getIssue().getLocation().getId().equals(locationId)))
            .limit(10)
            .map(issueService::mapTimeline)
            .toList();

        long openTotal = pending + verified + inProgress;
        String aiSummary = aiService.generatePerformanceSummary(locName, total, resolvedGovt, resolvedCommunity, openTotal, roundedAvg);

        String recordsNote = "Metrics calculated solely from database issue records. Political or party attribution is never auto-assigned without verified documentation.";

        return new DashboardStatsResponse(
            locationId,
            locName,
            total,
            verified,
            inProgress,
            pending,
            rejected,
            resolvedGovt,
            resolvedCommunity,
            totalResolved,
            resolutionRate,
            roundedAvg,
            categoryBreakdown,
            deptPerf,
            recentActivity,
            aiSummary,
            recordsNote
        );
    }

    public HistoricalStatsResponse getHistoricalStats(Long locationId, int years) {
        int safeYears = Math.max(1, Math.min(years, 10));
        int currentYear = Year.now().getValue();
        int startYear = currentYear - safeYears + 1;

        List<Issue> issues = locationId != null
            ? issueRepository.findByLocationIdOrderByReportedAtDesc(locationId)
            : issueRepository.findAll();

        String locName = "All India";
        if (locationId != null) {
            locName = locationRepository.findById(locationId)
                .map(Location::getName)
                .orElse("Selected Location");
        }

        List<HistoricalYearStat> yearly = new ArrayList<>();
        for (int y = startYear; y <= currentYear; y++) {
            final int year = y;
            List<Issue> yearIssues = issues.stream()
                .filter(i -> i.getReportedAt() != null && i.getReportedAt().getYear() == year)
                .toList();

            long reported = yearIssues.size();
            long govt = yearIssues.stream().filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getResolutionSource() == ResolutionSource.GOVERNMENT_RESOLVED).count();
            long comm = yearIssues.stream().filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getResolutionSource() == ResolutionSource.COMMUNITY_RESOLVED).count();
            long pend = yearIssues.stream().filter(i -> i.getStatus() != IssueStatus.RESOLVED && i.getStatus() != IssueStatus.REJECTED).count();
            double avg = yearIssues.stream()
                .filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getReportedAt() != null && i.getResolvedAt() != null)
                .mapToDouble(i -> Math.max(0.1, Duration.between(i.getReportedAt(), i.getResolvedAt()).toHours() / 24.0))
                .average()
                .orElse(0.0);

            yearly.add(new HistoricalYearStat(year, reported, govt, comm, pend, Math.round(avg * 10.0) / 10.0));
        }

        double overallAvg = issues.stream()
            .filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getReportedAt() != null && i.getResolvedAt() != null)
            .mapToDouble(i -> Math.max(0.1, Duration.between(i.getReportedAt(), i.getResolvedAt()).toHours() / 24.0))
            .average()
            .orElse(0.0);
        overallAvg = Math.round(overallAvg * 10.0) / 10.0;

        String trend = buildTrendSummary(locName, yearly, overallAvg);
        String note = "Historical counts distinguish verified Government-Resolved, Community-Resolved, and Pending issues per calendar year. Missing tenure/party records are never guessed.";

        return new HistoricalStatsResponse(locationId, locName, safeYears, yearly, overallAvg, trend, note);
    }

    public String buildCsvReport(Long locationId, int years) {
        HistoricalStatsResponse hist = getHistoricalStats(locationId, years);
        StringBuilder sb = new StringBuilder();
        sb.append("Location,Year,Reported,Government Resolved,Community Resolved,Pending,Avg Resolution Days\n");
        for (HistoricalYearStat row : hist.yearlyStats()) {
            sb.append('"').append(hist.locationName().replace("\"", "\"\"")).append('"').append(',')
              .append(row.year()).append(',')
              .append(row.reported()).append(',')
              .append(row.govtResolved()).append(',')
              .append(row.communityResolved()).append(',')
              .append(row.pending()).append(',')
              .append(row.avgResolutionDays()).append('\n');
        }
        return sb.toString();
    }

    private String buildTrendSummary(String locName, List<HistoricalYearStat> yearly, double overallAvg) {
        long total = yearly.stream().mapToLong(HistoricalYearStat::reported).sum();
        if (total == 0) return "No historical issue records found for " + locName + " in this period.";
        long govt = yearly.stream().mapToLong(HistoricalYearStat::govtResolved).sum();
        long comm = yearly.stream().mapToLong(HistoricalYearStat::communityResolved).sum();
        return "Over the selected " + yearly.size() + "-year period in " + locName + ", "
            + total + " issues were recorded (" + govt + " resolved by government, "
            + comm + " resolved by community groups), with an overall average resolution time of "
            + overallAvg + " days.";
    }
}
