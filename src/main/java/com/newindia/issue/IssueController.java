package com.newindia.issue;

import com.newindia.issue.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;

    @PostMapping
    public ResponseEntity<IssueResponse> reportIssue(@RequestBody CreateIssueRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.reportIssue(request, email));
    }

    @GetMapping
    public ResponseEntity<List<IssueResponse>> getAllIssues(
        @RequestParam(value = "locationId", required = false) Long locationId,
        @RequestParam(value = "status", required = false) IssueStatus status,
        @RequestParam(value = "category", required = false) IssueCategory category,
        @RequestParam(value = "source", required = false) ResolutionSource source
    ) {
        return ResponseEntity.ok(issueService.getAllIssues(locationId, status, category, source));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueDetailResponse> getIssueDetails(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getIssueDetails(id));
    }

    @GetMapping("/track/{code}")
    public ResponseEntity<IssueDetailResponse> trackByCode(@PathVariable String code) {
        return ResponseEntity.ok(issueService.trackByCode(code));
    }

    @GetMapping("/{id}/timeline")
    public ResponseEntity<List<IssueTimelineResponse>> getTimeline(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getTimeline(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<IssueResponse> updateStatus(
        @PathVariable Long id,
        @RequestBody UpdateStatusRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.updateStatus(id, request, email));
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<IssueResponse> verifyIssue(
        @PathVariable Long id,
        @RequestBody VerifyIssueRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.verifyIssue(id, request, email));
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<IssueResponse> resolveIssue(
        @PathVariable Long id,
        @RequestBody ResolveIssueRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.resolveIssue(id, request, email));
    }

    @PostMapping("/{id}/support")
    public ResponseEntity<Map<String, Object>> toggleSupport(@PathVariable Long id) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.toggleSupport(id, email));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<IssueCommentResponse>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getComments(id));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<IssueCommentResponse> addComment(
        @PathVariable Long id,
        @RequestBody IssueCommentRequest request
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(issueService.addComment(id, request.content(), email));
    }
}
