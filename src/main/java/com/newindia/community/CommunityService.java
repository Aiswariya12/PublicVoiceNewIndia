package com.newindia.community;

import com.newindia.common.exception.ResourceNotFoundException;
import com.newindia.community.dto.*;
import com.newindia.issue.*;
import com.newindia.live.LiveEventService;
import com.newindia.location.Location;
import com.newindia.location.LocationRepository;
import com.newindia.user.User;
import com.newindia.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private final CommunityGroupRepository groupRepository;
    private final CommunityRepository projectRepository;
    private final LocationRepository locationRepository;
    private final IssueRepository issueRepository;
    private final UserRepository userRepository;
    private final IssueService issueService;
    private final LiveEventService liveEventService;

    @Value("${app.sla.community-adoption-days:15}")
    private long communityAdoptionDays;

    public List<CommunityGroupResponse> getAllGroups(Long locationId) {
        List<CommunityGroup> groups = locationId != null
            ? groupRepository.findByLocationId(locationId)
            : groupRepository.findAll();

        return groups.stream().map(this::mapGroup).toList();
    }

    @Transactional
    public CommunityGroupResponse createGroup(CreateCommunityGroupRequest request, String userEmail) {
        if (request.name() == null || request.name().isBlank()) {
            throw new IllegalArgumentException("Community group name is required");
        }
        User leader = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Location location = request.locationId() != null
            ? locationRepository.findById(request.locationId()).orElse(null)
            : null;

        CommunityGroup group = CommunityGroup.builder()
            .name(request.name().trim())
            .registrationNumber(request.registrationNumber())
            .description(request.description())
            .location(location)
            .leader(leader)
            .activeVolunteers(request.activeVolunteers() != null ? request.activeVolunteers() : 5)
            .contactEmail(request.contactEmail() != null ? request.contactEmail() : leader.getEmail())
            .verified(true)
            .build();
        group = groupRepository.save(group);
        return mapGroup(group);
    }

    public List<CommunityProjectResponse> getAllProjects() {
        return projectRepository.findAllByOrderByUpdatedAtDesc().stream()
            .map(this::mapProject).toList();
    }

    @Transactional
    public CommunityProjectResponse adoptIssue(Long issueId, AdoptIssueRequest request, String userEmail) {
        Issue issue = issueRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User actor = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (issue.getStatus() == IssueStatus.RESOLVED || issue.getStatus() == IssueStatus.REJECTED) {
            throw new IllegalStateException("Resolved or rejected issues cannot be adopted");
        }
        if (projectRepository.findByIssueId(issueId).isPresent()) {
            throw new IllegalStateException("This issue has already been adopted by a community group");
        }

        long daysOpen = issue.getReportedAt() != null
            ? Duration.between(issue.getReportedAt(), LocalDateTime.now()).toDays()
            : 0;
        if (daysOpen < communityAdoptionDays) {
            throw new IllegalStateException("Issue is not yet eligible for community adoption. Government SLA period is " + communityAdoptionDays + " days (currently " + daysOpen + " days open).");
        }

        CommunityGroup group = groupRepository.findById(request.groupId())
            .orElseThrow(() -> new ResourceNotFoundException("Community group not found"));

        CommunityProject project = CommunityProject.builder()
            .issue(issue)
            .group(group)
            .status("ADOPTED")
            .volunteerCount(request.volunteerCount() != null ? request.volunteerCount() : Math.max(1, group.getActiveVolunteers() / 2))
            .progressNotes(request.progressNotes() != null && !request.progressNotes().isBlank()
                ? request.progressNotes().trim()
                : "Adopted by " + group.getName() + " after government SLA elapsed.")
            .startedAt(LocalDateTime.now())
            .build();
        project = projectRepository.save(project);

        IssueStatus prev = issue.getStatus();
        issue.setAdoptedByGroupId(group.getId());
        issue.setAdoptedByGroupName(group.getName());
        issue.setStatus(IssueStatus.IN_PROGRESS);
        issueRepository.save(issue);

        issueService.logTimeline(issue, prev, IssueStatus.IN_PROGRESS, "COMMUNITY_ADOPTED",
            "Adopted by community group '" + group.getName() + "' (" + project.getVolunteerCount() + " volunteers mobilized).", actor);

        liveEventService.broadcast(
            "COMMUNITY_ADOPTED",
            group.getName() + " adopted " + (issue.getIssueCode() != null ? issue.getIssueCode() : "#" + issue.getId()),
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), IssueStatus.IN_PROGRESS.name(), actor.getFullName()
        );

        return mapProject(project);
    }

    @Transactional
    public CommunityProjectResponse updateProgress(Long projectId, CommunityProgressRequest request, String userEmail) {
        CommunityProject project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Community project not found"));
        User actor = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        project.setStatus("IN_PROGRESS");
        if (request.volunteerCount() != null) project.setVolunteerCount(request.volunteerCount());
        if (request.progressNotes() != null && !request.progressNotes().isBlank()) {
            project.setProgressNotes(request.progressNotes().trim());
        }
        project = projectRepository.save(project);

        Issue issue = project.getIssue();
        issueService.logTimeline(issue, issue.getStatus(), issue.getStatus(), "COMMUNITY_PROGRESS",
            "Community progress (" + project.getGroup().getName() + "): " + project.getProgressNotes(), actor);

        return mapProject(project);
    }

    @Transactional
    public CommunityProjectResponse completeProject(Long projectId, CommunityProgressRequest request, String userEmail) {
        CommunityProject project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Community project not found"));
        User actor = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        project.setStatus("VERIFIED_COMPLETE");
        project.setCompletedAt(LocalDateTime.now());
        if (request.volunteerCount() != null) project.setVolunteerCount(request.volunteerCount());
        if (request.progressNotes() != null && !request.progressNotes().isBlank()) {
            project.setProgressNotes(request.progressNotes().trim());
        }
        project = projectRepository.save(project);

        Issue issue = project.getIssue();
        IssueStatus prev = issue.getStatus();
        issue.setStatus(IssueStatus.RESOLVED);
        issue.setResolutionSource(ResolutionSource.COMMUNITY_RESOLVED);
        issue.setResolvedBy(actor);
        issue.setResolvedAt(LocalDateTime.now());
        issue.setResolutionNotes("Resolved by community group '" + project.getGroup().getName() + "': " + project.getProgressNotes());
        issueRepository.save(issue);

        issueService.logTimeline(issue, prev, IssueStatus.RESOLVED, "RESOLVED",
            "Completed by Community Group '" + project.getGroup().getName() + "' and marked COMMUNITY_RESOLVED.", actor);

        liveEventService.broadcast(
            "ISSUE_RESOLVED",
            project.getGroup().getName() + " resolved " + (issue.getIssueCode() != null ? issue.getIssueCode() : "#" + issue.getId()) + " (Community Action)",
            issue.getId(), issue.getIssueCode(), issue.getLocation().getId(), IssueStatus.RESOLVED.name(), actor.getFullName()
        );

        return mapProject(project);
    }

    private CommunityGroupResponse mapGroup(CommunityGroup g) {
        long adopted = projectRepository.findByGroupIdOrderByStartedAtDesc(g.getId()).size();
        long completed = projectRepository.countByGroupIdAndStatus(g.getId(), "VERIFIED_COMPLETE");
        return new CommunityGroupResponse(
            g.getId(),
            g.getName(),
            g.getRegistrationNumber(),
            g.getDescription(),
            g.getLocation() != null ? g.getLocation().getId() : null,
            g.getLocation() != null ? g.getLocation().getName() : "All Locations",
            g.getLeader() != null ? g.getLeader().getFullName() : "Coordinator",
            g.getActiveVolunteers(),
            g.getContactEmail(),
            g.getVerified(),
            adopted,
            completed,
            g.getCreatedAt()
        );
    }

    private CommunityProjectResponse mapProject(CommunityProject p) {
        Issue i = p.getIssue();
        return new CommunityProjectResponse(
            p.getId(),
            i.getId(),
            i.getIssueCode(),
            i.getTitle(),
            i.getStatus().name(),
            i.getLocation() != null ? i.getLocation().getName() : "",
            p.getGroup().getId(),
            p.getGroup().getName(),
            p.getStatus(),
            p.getVolunteerCount(),
            p.getProgressNotes(),
            p.getStartedAt(),
            p.getCompletedAt(),
            p.getUpdatedAt()
        );
    }
}
