package com.newindia.media;

import com.newindia.issue.dto.IssueMediaResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/media")
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;

    @PostMapping("/issues/{issueId}")
    public ResponseEntity<IssueMediaResponse> upload(
        @PathVariable Long issueId,
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "mediaType", defaultValue = "BEFORE_PHOTO") String mediaType
    ) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(mediaService.uploadMedia(issueId, file, mediaType, email));
    }

    @GetMapping("/issues/{issueId}")
    public ResponseEntity<List<IssueMediaResponse>> list(@PathVariable Long issueId) {
        return ResponseEntity.ok(mediaService.getIssueMedia(issueId));
    }
}
