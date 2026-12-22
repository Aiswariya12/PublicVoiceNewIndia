package com.newindia.issue;

import com.newindia.ai.AiAssistanceService;
import com.newindia.common.exception.ResourceNotFoundException;
import com.newindia.department.Department;
import com.newindia.department.DepartmentRepository;
import com.newindia.issue.dto.*;
import com.newindia.live.LiveEventService;
import com.newindia.location.Location;
import com.newindia.location.LocationRepository;
import com.newindia.media.IssueMedia;
import com.newindia.media.IssueMediaRepository;
import com.newindia.user.User;
import com.newindia.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class IssueService {

    private final IssueRepository issueRepository;
    private final LocationRepository locationRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final IssueTimelineRepository timelineRepository;
    private final IssueCommentRepository commentRepository;
    private final IssueSupportRepository supportRepository;
    private final IssueMediaRepository mediaRepository;
    private final AiAssistanceService aiService;
    private final LiveEventService liveEventService;

    @Value("${app.sla.community-adoption-days:15}")
    private long communityAdoptionDays;

    @Transactional
    public IssueResponse reportIssue(CreateIssueRequest request, String userEmail) {
        if (request == null || request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("Issue title is required");
        }
        if (request.locationId() == null) {
            throw new IllegalArgumentException("Location selection is required");
        }
        User reporter = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Location location = locationRepository.findById(request.locationId())
                .orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        // AI triage & duplicate check
        AiAssistanceService.AiAnalysisResult ai = aiService.analyzeDraft(
            request.title(), request.description(), location.getId()
        );

        IssueCategory finalCategory = request.category() != null ? request.category() : ai.suggestedCategory();
        IssuePriority finalPriority = request.priority() != null ? request.priority() : ai.suggestedPriority();

        Department assignedDept = null;
        if (request.departmentId() != null) {
            assignedDept = departmentRepository.findById(request.departmentId()).orElse(null);
        } else {
            assignedDept = guessDepartment(finalCategory);
        }

        Issue issue = Issue.builder()
                .title(request.title().trim())
                .description(request.description() == null ? "" : request.description().trim())
                .category(finalCategory)
                .priority(finalPriority)
                .status(IssueStatus.PENDING)
                .resolutionSource(ResolutionSource.PENDING)
                .location(location)
                .latitude(request.latitude() != null ? request.latitude() : location.getLatitude())
                .longitude(request.longitude() != null ? request.longitude() : location.getLongitude())
                .reporter(reporter)
                .assignedDepartment(assignedDept)
                .aiCategorySuggestion(ai.suggestedCategory().name())
                .aiDuplicateWarning(ai.duplicateWarning())
                .aiSuspiciousFlag(ai.suspiciousFlag())
                .aiSuspiciousReason(ai.suspiciousReason())
                .administrationLabel(location.getAdministrationLabel())
                .tenurePeriod(location.getTenurePeriod())
                .evidenceRecordVerified(Boolean.FALSE)
                .supportCount(0)
                .reportedAt(LocalDateTime.now())
                .build();

        issue = issueRepository.save(issue);
        if (issue.getIssueCode() == null) {
            issue.setIssueCode(String.format("PV-%d-%04d", Year.now().getValue(), issue.getId()));
            issue = issueRepository.save(issue);
        }

        logTimeline(issue, null, IssueStatus.PENDING, "REPORTED",
            "Issue reported by " + reporter.getFullName()
                + (assignedDept != null ? " • Routed to " + assignedDept.getName() : ""),
            reporter);

        liveEventService.broadcast(
            "ISSUE_REPORTED",
            "New " + finalCategory.name() + " issue " + issue.getIssueCode() + " reported in " + location.getName(),
            issue.getId(), issue.getIssueCode(), location.getId(), issue.getStatus().name(), reporter.getFullName()
        );

        return mapToResponse(issue, getCurrentUserId());
    }

    public IssueResponse createIssue(CreateIssueRequest request, String userEmail) {
        return reportIssue(request, userEmail);
    }

    @Transactional
    public IssueResponse verifyIssue(Long issueId, VerifyIssueRequest request, String verifierEmail) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User verifier = userRepository.findByEmail(verifierEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        IssueStatus prev = issue.getStatus();
        boolean isVerified = request.verified() == null || request.verified();
        IssueStatus nextStatus = isVerified ? IssueStatus.VERIFIED : IssueStatus.REJECTED;

        issue.setStatus(nextStatus);
        issue.setVerifiedBy(verifier);
        issue.setVerifiedAt(LocalDateTime.now());
        if (request.departmentId() != null) {
            departmentRepository.findById(request.departmentId()).ifPresent(issue::setAssignedDepartment);
        }
        if (request.priority() != null) {
            issue.setPriority(request.priority());
        }
        if (request.evidenceRecordVerified() != null) {
            issue.setEvidenceRecordVerified(request.evidenceRecordVerified());
        }
        issueRepository.save(issue);

        String defaultNote = isVerified
            ? "Verified as legitimate civic issue by " + verifier.getFullName()
            : "Rejected after verification review by " + verifier.getFullName();
        String note = (request.notes() != null && !request.notes().isBlank()) ? request.notes().trim() : defaultNote;

        logTimeline(issue, prev, nextStatus, isVerified ? "VERIFIED" : "REJECTED", note, verifier);

        liveEventService.broadcast(
            isVerified ? "ISSUE_VERIFIED" : "ISSUE_REJECTED",
            issueCodeOrId(issue) + (isVerified ? " verified by " : " rejected by ") + verifier.getFullName(),
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), nextStatus.name(), verifier.getFullName()
        );

        return mapToResponse(issue, verifier.getId());
    }

    @Transactional
    public IssueResponse resolveIssue(Long issueId, ResolveIssueRequest request, String actorEmail) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User actor = userRepository.findByEmail(actorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        IssueStatus prev = issue.getStatus();
        ResolutionSource source = request.resolutionSource() != null
            ? request.resolutionSource()
            : ResolutionSource.GOVERNMENT_RESOLVED;

        issue.setStatus(IssueStatus.RESOLVED);
        issue.setResolutionSource(source);
        issue.setResolvedBy(actor);
        issue.setResolvedAt(LocalDateTime.now());
        if (request.resolutionNotes() != null && !request.resolutionNotes().isBlank()) {
            issue.setResolutionNotes(request.resolutionNotes().trim());
        }
        if (request.departmentId() != null) {
            departmentRepository.findById(request.departmentId()).ifPresent(issue::setAssignedDepartment);
        }
        if (request.evidenceRecordVerified() != null) {
            issue.setEvidenceRecordVerified(request.evidenceRecordVerified());
        }
        if (request.administrationLabel() != null && !request.administrationLabel().isBlank()) {
            issue.setAdministrationLabel(request.administrationLabel().trim());
        }
        if (request.tenurePeriod() != null && !request.tenurePeriod().isBlank()) {
            issue.setTenurePeriod(request.tenurePeriod().trim());
        }

        issueRepository.save(issue);

        String sourceLabel = source == ResolutionSource.COMMUNITY_RESOLVED
            ? "Community Group"
            : "Government Authority";
        String note = "Marked RESOLVED by " + sourceLabel
            + ((request.resolutionNotes() != null && !request.resolutionNotes().isBlank()) ? " — " + request.resolutionNotes().trim() : "");
        logTimeline(issue, prev, IssueStatus.RESOLVED, "RESOLVED", note, actor);

        liveEventService.broadcast(
            "ISSUE_RESOLVED",
            issueCodeOrId(issue) + " resolved by " + sourceLabel,
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), IssueStatus.RESOLVED.name(), actor.getFullName()
        );

        return mapToResponse(issue, actor.getId());
    }

    @Transactional
    public IssueResponse updateStatus(Long issueId, UpdateStatusRequest request, String actorEmail) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User actor = actorEmail != null ? userRepository.findByEmail(actorEmail).orElse(null) : null;

        IssueStatus prev = issue.getStatus();
        IssueStatus newStatus = request.status();
        issue.setStatus(newStatus);

        if (request.departmentId() != null) {
            departmentRepository.findById(request.departmentId()).ifPresent(issue::setAssignedDepartment);
        }

        if (newStatus == IssueStatus.VERIFIED && issue.getVerifiedAt() == null && actor != null) {
            issue.setVerifiedBy(actor);
            issue.setVerifiedAt(LocalDateTime.now());
        }

        if (newStatus == IssueStatus.RESOLVED) {
            if (request.resolutionSource() != null) {
                issue.setResolutionSource(request.resolutionSource());
            } else if (issue.getResolutionSource() == null || issue.getResolutionSource() == ResolutionSource.PENDING) {
                issue.setResolutionSource(
                    issue.getAdoptedByGroupId() != null
                        ? ResolutionSource.COMMUNITY_RESOLVED
                        : ResolutionSource.GOVERNMENT_RESOLVED
                );
            }
            if (issue.getResolvedAt() == null) issue.setResolvedAt(LocalDateTime.now());
            if (actor != null) issue.setResolvedBy(actor);
            if (request.notes() != null && !request.notes().isBlank()) {
                issue.setResolutionNotes(request.notes().trim());
            }
        } else if (newStatus == IssueStatus.PENDING || newStatus == IssueStatus.IN_PROGRESS || newStatus == IssueStatus.VERIFIED) {
            if (prev == IssueStatus.RESOLVED) {
                issue.setResolutionSource(ResolutionSource.PENDING);
                issue.setResolvedAt(null);
            }
        }

        issueRepository.save(issue);

        String notes = (request.notes() != null && !request.notes().isBlank())
            ? request.notes().trim()
            : "Status updated from " + prev + " to " + newStatus;
        logTimeline(issue, prev, newStatus, newStatus == IssueStatus.RESOLVED ? "RESOLVED" : "STATUS_CHANGED", notes, actor);

        liveEventService.broadcast(
            "STATUS_CHANGED",
            issueCodeOrId(issue) + " moved to " + newStatus.name().replace('_', ' '),
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), newStatus.name(),
            actor != null ? actor.getFullName() : "System"
        );

        return mapToResponse(issue, actor != null ? actor.getId() : null);
    }

    public List<IssueResponse> getAllIssues(Long locationId, IssueStatus status, IssueCategory category, ResolutionSource source) {
        Long currentUserId = getCurrentUserId();
        Set<Long> supportedIds = currentUserId != null
            ? new HashSet<>(supportRepository.findIssueIdsByUserId(currentUserId))
            : Set.of();

        List<Issue> list = locationId != null
            ? issueRepository.findByLocationIdOrderByReportedAtDesc(locationId)
            : issueRepository.findAllByOrderByReportedAtDesc();

        return list.stream()
            .filter(i -> status == null || i.getStatus() == status)
            .filter(i -> category == null || i.getCategory() == category)
            .filter(i -> source == null || i.getResolutionSource() == source)
            .map(i -> mapToResponse(i, supportedIds.contains(i.getId())))
            .toList();
    }

    public IssueDetailResponse getIssueDetails(Long issueId) {
        Issue issue = issueRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        return buildDetailResponse(issue);
    }

    public IssueDetailResponse trackByCode(String code) {
        String clean = code == null ? "" : code.trim();
        Optional<Issue> opt = issueRepository.findByIssueCodeIgnoreCase(clean);
        if (opt.isEmpty() && clean.matches("\\d+")) {
            opt = issueRepository.findById(Long.parseLong(clean));
        }
        Issue issue = opt.orElseThrow(() -> new ResourceNotFoundException("No issue found with reference ID: " + clean));
        return buildDetailResponse(issue);
    }

    public List<IssueTimelineResponse> getTimeline(Long issueId) {
        return timelineRepository.findByIssueIdOrderByTimestampAsc(issueId).stream()
            .map(this::mapTimeline)
            .toList();
    }

    @Transactional
    public Map<String, Object> toggleSupport(Long issueId, String userEmail) {
        Issue issue = issueRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User user = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Optional<IssueSupport> existing = supportRepository.findByIssueIdAndUserId(issueId, user.getId());
        boolean supported;
        if (existing.isPresent()) {
            supportRepository.delete(existing.get());
            supported = false;
        } else {
            supportRepository.save(IssueSupport.builder().issue(issue).user(user).build());
            supported = true;
        }
        long count = supportRepository.countByIssueId(issueId);
        issue.setSupportCount((int) count);
        issueRepository.save(issue);

        return Map.of("issueId", issueId, "supportCount", count, "supportedByMe", supported);
    }

    @Transactional
    public IssueCommentResponse addComment(Long issueId, String content, String userEmail) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Comment text cannot be empty");
        }
        Issue issue = issueRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User author = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        IssueComment comment = IssueComment.builder()
            .issue(issue)
            .author(author)
            .content(content.trim())
            .build();
        comment = commentRepository.save(comment);

        liveEventService.broadcast(
            "COMMENT_ADDED",
            author.getFullName() + " commented on " + issueCodeOrId(issue),
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), issue.getStatus().name(), author.getFullName()
        );

        return new IssueCommentResponse(
            comment.getId(),
            author.getFullName(),
            author.getRole().name(),
            comment.getContent(),
            comment.getCreatedAt()
        );
    }

    public List<IssueCommentResponse> getComments(Long issueId) {
        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId).stream()
            .map(c -> new IssueCommentResponse(
                c.getId(),
                c.getAuthor().getFullName(),
                c.getAuthor().getRole().name(),
                c.getContent(),
                c.getCreatedAt()
            ))
            .toList();
    }

    public IssueDetailResponse buildDetailResponse(Issue issue) {
        Long currentUserId = getCurrentUserId();
        boolean supported = currentUserId != null && supportRepository.existsByIssueIdAndUserId(issue.getId(), currentUserId);

        List<IssueTimelineResponse> timeline = timelineRepository.findByIssueIdOrderByTimestampAsc(issue.getId()).stream()
            .map(this::mapTimeline).toList();
        List<IssueMediaResponse> media = mediaRepository.findByIssueIdOrderByUploadedAtDesc(issue.getId()).stream()
            .map(m -> new IssueMediaResponse(
                m.getId(), m.getFileUrl(), m.getMediaType(), m.getOriginalFileName(), m.getFileSize(),
                m.getUploadedBy() != null ? m.getUploadedBy().getFullName() : "Citizen",
                m.getUploadedAt()
            )).toList();
        List<IssueCommentResponse> comments = getComments(issue.getId());

        return new IssueDetailResponse(mapToResponse(issue, supported), timeline, media, comments);
    }

    public void logTimeline(Issue issue, IssueStatus prev, IssueStatus next, String actionType, String notes, User actor) {
        timelineRepository.save(IssueTimeline.builder()
            .issue(issue)
            .previousStatus(prev)
            .status(next)
            .actionType(actionType)
            .notes(notes)
            .actionBy(actor)
            .build());
    }

    public IssueTimelineResponse mapTimeline(IssueTimeline t) {
        return new IssueTimelineResponse(
            t.getId(),
            t.getPreviousStatus(),
            t.getStatus(),
            t.getActionType(),
            t.getNotes(),
            t.getActionBy() != null ? t.getActionBy().getFullName() : "System",
            t.getActionBy() != null ? t.getActionBy().getRole().name() : "SYSTEM",
            t.getTimestamp()
        );
    }

    public IssueResponse mapToResponse(Issue issue, Long currentUserId) {
        boolean supported = currentUserId != null && supportRepository.existsByIssueIdAndUserId(issue.getId(), currentUserId);
        return mapToResponse(issue, supported);
    }

    public IssueResponse mapToResponse(Issue issue, boolean supportedByMe) {
        List<IssueMedia> mediaList = mediaRepository.findByIssueIdOrderByUploadedAtDesc(issue.getId());
        String beforeUrl = mediaList.stream()
            .filter(m -> "BEFORE_PHOTO".equalsIgnoreCase(m.getMediaType()))
            .map(IssueMedia::getFileUrl).findFirst().orElse(null);
        String afterUrl = mediaList.stream()
            .filter(m -> "AFTER_RESOLUTION".equalsIgnoreCase(m.getMediaType()) || "COMMUNITY_PROGRESS".equalsIgnoreCase(m.getMediaType()))
            .map(IssueMedia::getFileUrl).findFirst().orElse(null);

        long commentCount = commentRepository.countByIssueId(issue.getId());
        long daysOpen = 0;
        if (issue.getReportedAt() != null) {
            LocalDateTime end = issue.getResolvedAt() != null ? issue.getResolvedAt() : LocalDateTime.now();
            daysOpen = Math.max(0, Duration.between(issue.getReportedAt(), end).toDays());
        }
        boolean slaEligible = issue.getStatus() != IssueStatus.RESOLVED
            && issue.getStatus() != IssueStatus.REJECTED
            && issue.getAdoptedByGroupId() == null
            && daysOpen >= communityAdoptionDays;

        Location loc = issue.getLocation();
        String displayLocation = loc != null
            ? loc.getName() + (loc.getDistrict() != null ? ", " + loc.getDistrict() : "") + (loc.getPinCode() != null ? " (" + loc.getPinCode() + ")" : "")
            : "Unknown";

        return new IssueResponse(
            issue.getId(),
            issueCodeOrId(issue),
            issue.getTitle(),
            issue.getDescription(),
            issue.getCategory(),
            issue.getStatus(),
            issue.getResolutionSource(),
            issue.getPriority() != null ? issue.getPriority() : IssuePriority.MEDIUM,
            loc != null ? loc.getId() : null,
            displayLocation,
            loc != null ? loc.getBlock() : null,
            loc != null ? loc.getDistrict() : null,
            loc != null ? loc.getState() : null,
            loc != null ? loc.getLgdCode() : null,
            loc != null ? loc.getPinCode() : null,
            issue.getLatitude(),
            issue.getLongitude(),
            issue.getReporter() != null ? issue.getReporter().getFullName() : "Citizen",
            issue.getAssignedDepartment() != null ? issue.getAssignedDepartment().getId() : null,
            issue.getAssignedDepartment() != null ? issue.getAssignedDepartment().getName() : null,
            issue.getVerifiedBy() != null ? issue.getVerifiedBy().getFullName() : null,
            issue.getVerifiedAt(),
            issue.getResolvedBy() != null ? issue.getResolvedBy().getFullName() : null,
            issue.getResolvedAt(),
            issue.getResolutionNotes(),
            issue.getSupportCount() != null ? issue.getSupportCount() : 0,
            supportedByMe,
            commentCount,
            (long) mediaList.size(),
            beforeUrl,
            afterUrl,
            issue.getAiCategorySuggestion(),
            issue.getAiDuplicateWarning(),
            Boolean.TRUE.equals(issue.getAiSuspiciousFlag()),
            issue.getAiSuspiciousReason(),
            issue.getAdoptedByGroupId(),
            issue.getAdoptedByGroupName(),
            slaEligible,
            daysOpen,
            issue.getAdministrationLabel(),
            issue.getTenurePeriod(),
            Boolean.TRUE.equals(issue.getEvidenceRecordVerified()),
            issue.getReportedAt()
        );
    }

    private Department guessDepartment(IssueCategory category) {
        String code = switch (category) {
            case ROAD -> "PWD";
            case WATER -> "WATER";
            case GARBAGE -> "SAN";
            case STREETLIGHT -> "ELEC";
            case DRAINAGE -> "DRAIN";
            case SCHOOL_SAFETY -> "EDU";
            case OTHER -> "GEN";
        };
        return departmentRepository.findByCode(code).orElse(null);
    }

    private String issueCodeOrId(Issue issue) {
        return issue.getIssueCode() != null ? issue.getIssueCode() : ("PV-" + issue.getId());
    }

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return userRepository.findByEmail(auth.getName()).map(User::getId).orElse(null);
    }
}
