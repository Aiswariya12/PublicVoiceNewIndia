package com.newindia.ai;

import com.newindia.issue.Issue;
import com.newindia.issue.IssueCategory;
import com.newindia.issue.IssuePriority;
import com.newindia.issue.IssueRepository;
import com.newindia.issue.IssueStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiAssistanceService {

    private final IssueRepository issueRepository;

    private static final Set<String> STOP_WORDS = Set.of(
        "the", "and", "for", "with", "near", "from", "this", "that", "have", "has", "been",
        "very", "are", "was", "not", "our", "out", "into", "over", "after", "before", "road"
    );

    public record AiAnalysisResult(
        IssueCategory suggestedCategory,
        IssuePriority suggestedPriority,
        String duplicateWarning,
        Long duplicateIssueId,
        String duplicateIssueCode,
        double duplicateSimilarity,
        boolean suspiciousFlag,
        String suspiciousReason
    ) {}

    public AiAnalysisResult analyzeDraft(String title, String description, Long locationId) {
        String combined = ((title == null ? "" : title) + " " + (description == null ? "" : description)).toLowerCase();

        IssueCategory suggestedCat = detectCategory(combined);
        IssuePriority suggestedPriority = detectPriority(combined, suggestedCat);

        String dupWarning = null;
        Long dupId = null;
        String dupCode = null;
        double maxSim = 0.0;

        if (title != null && title.trim().length() >= 5 && locationId != null) {
            Set<String> newTokens = tokenize(title + " " + (description == null ? "" : description));
            List<Issue> openIssues = issueRepository.findByLocationIdAndStatusIn(
                locationId,
                List.of(IssueStatus.PENDING, IssueStatus.VERIFIED, IssueStatus.IN_PROGRESS)
            );

            for (Issue existing : openIssues) {
                Set<String> existingTokens = tokenize(
                    (existing.getTitle() == null ? "" : existing.getTitle()) + " " +
                    (existing.getDescription() == null ? "" : existing.getDescription())
                );
                double sim = jaccard(newTokens, existingTokens);
                if (sim > maxSim) {
                    maxSim = sim;
                    if (sim >= 0.40) {
                        dupId = existing.getId();
                        dupCode = existing.getIssueCode() != null ? existing.getIssueCode() : ("#" + existing.getId());
                    }
                }
            }

            if (dupId != null) {
                int pct = (int) Math.round(maxSim * 100);
                dupWarning = "Possible duplicate (" + pct + "% similarity) with open issue " + dupCode + ". Consider supporting it instead of creating a duplicate.";
            }
        }

        boolean suspicious = false;
        String reason = null;
        if (title != null && description != null) {
            if (title.trim().equalsIgnoreCase(description.trim()) && title.length() > 10) {
                suspicious = true;
                reason = "Headline and description are identical; please include landmark details.";
            }
        }

        return new AiAnalysisResult(
            suggestedCat,
            suggestedPriority,
            dupWarning,
            dupId,
            dupCode,
            Math.round(maxSim * 100.0) / 100.0,
            suspicious,
            reason
        );
    }

    public IssueCategory detectCategory(String text) {
        if (containsAny(text, "school", "classroom", "roof collapse", "unsafe building", "boundary wall", "college", "student")) {
            return IssueCategory.SCHOOL_SAFETY;
        }
        if (containsAny(text, "drain", "drainage", "sewer", "sewage", "manhole", "waterlogging", "overflow drain", "clogged")) {
            return IssueCategory.DRAINAGE;
        }
        if (containsAny(text, "water", "pipe", "pipeline", "drinking", "tap", "supply", "leakage", "borewell", "handpump")) {
            return IssueCategory.WATER;
        }
        if (containsAny(text, "garbage", "waste", "trash", "dump", "smell", "sanitation", "sweeping", "litter", "plastic")) {
            return IssueCategory.GARBAGE;
        }
        if (containsAny(text, "light", "streetlight", "lamp", "dark", "pole", "bulb", "led", "electricity")) {
            return IssueCategory.STREETLIGHT;
        }
        if (containsAny(text, "pothole", "road", "highway", "bridge", "asphalt", "street", "footpath", "divider", "traffic")) {
            return IssueCategory.ROAD;
        }
        return IssueCategory.OTHER;
    }

    public IssuePriority detectPriority(String text, IssueCategory category) {
        if (containsAny(text, "collapse", "electrocution", "death", "accident", "flood", "urgent", "emergency", "critical", "hospital", "children", "danger", "life")) {
            return IssuePriority.CRITICAL;
        }
        if (category == IssueCategory.SCHOOL_SAFETY || category == IssueCategory.DRAINAGE || category == IssueCategory.WATER) {
            if (containsAny(text, "burst", "broken", "open", "major", "severe", "no water", "contaminated", "hazard")) {
                return IssuePriority.HIGH;
            }
        }
        if (containsAny(text, "major", "severe", "days", "week", "blocked", "overflow", "pitch black", "unsafe")) {
            return IssuePriority.HIGH;
        }
        if (containsAny(text, "minor", "small", "request", "beautification", "suggestion")) {
            return IssuePriority.LOW;
        }
        return IssuePriority.MEDIUM;
    }

    public String generatePerformanceSummary(
        String locationLabel,
        long total,
        long govtResolved,
        long communityResolved,
        long pending,
        double avgDays
    ) {
        if (total == 0) {
            return "No verified civic issues have been recorded for " + locationLabel + " yet.";
        }
        long resolved = govtResolved + communityResolved;
        int rate = (int) Math.round((resolved * 100.0) / total);
        String tone = rate >= 70 ? "strong" : rate >= 40 ? "moderate" : "slow";
        StringBuilder sb = new StringBuilder();
        sb.append(locationLabel).append(" shows ").append(tone).append(" civic resolution performance (")
          .append(rate).append("% resolved: ").append(govtResolved).append(" by government authorities, ")
          .append(communityResolved).append(" by local community groups, ").append(pending).append(" pending).");
        if (resolved > 0 && avgDays > 0) {
            sb.append(" Average documented resolution time is ").append(String.format("%.1f", avgDays)).append(" days.");
        }
        if (communityResolved > 0 && communityResolved >= govtResolved) {
            sb.append(" Community-led initiatives are carrying a major share of completed work.");
        } else if (pending > resolved) {
            sb.append(" Backlog exceeds completed work; eligible stale cases may be opened for community adoption.");
        }
        return sb.toString();
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    private Set<String> tokenize(String text) {
        if (text == null || text.isBlank()) return Set.of();
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
            .filter(w -> w.length() >= 3 && !STOP_WORDS.contains(w))
            .collect(Collectors.toSet());
    }

    private double jaccard(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) return 0.0;
        Set<String> intersection = new HashSet<>(a);
        intersection.retainAll(b);
        Set<String> union = new HashSet<>(a);
        union.addAll(b);
        return (double) intersection.size() / union.size();
    }
}
