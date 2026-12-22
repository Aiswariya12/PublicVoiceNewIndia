package com.newindia.community;

import com.newindia.community.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping("/groups")
    public List<CommunityGroupResponse> getGroups(
        @RequestParam(value = "locationId", required = false) Long locationId
    ) {
        return communityService.getAllGroups(locationId);
    }

    @PostMapping("/groups")
    public ResponseEntity<CommunityGroupResponse> createGroup(@RequestBody CreateCommunityGroupRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(communityService.createGroup(request, email));
    }

    @GetMapping("/projects")
    public List<CommunityProjectResponse> getProjects() {
        return communityService.getAllProjects();
    }

    @PostMapping("/adopt/{issueId}")
    public ResponseEntity<CommunityProjectResponse> adoptIssue(
        @PathVariable Long issueId,
        @RequestBody AdoptIssueRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(communityService.adoptIssue(issueId, request, email));
    }

    @PutMapping("/projects/{projectId}/progress")
    public ResponseEntity<CommunityProjectResponse> updateProgress(
        @PathVariable Long projectId,
        @RequestBody CommunityProgressRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(communityService.updateProgress(projectId, request, email));
    }

    @PostMapping("/projects/{projectId}/complete")
    public ResponseEntity<CommunityProjectResponse> completeProject(
        @PathVariable Long projectId,
        @RequestBody CommunityProgressRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(communityService.completeProject(projectId, request, email));
    }
}
