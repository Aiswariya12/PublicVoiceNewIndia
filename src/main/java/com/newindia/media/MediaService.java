package com.newindia.media;

import com.newindia.common.exception.ResourceNotFoundException;
import com.newindia.issue.Issue;
import com.newindia.issue.IssueRepository;
import com.newindia.issue.IssueTimeline;
import com.newindia.issue.IssueTimelineRepository;
import com.newindia.issue.dto.IssueMediaResponse;
import com.newindia.live.LiveEventService;
import com.newindia.user.User;
import com.newindia.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MediaService {

    private final LocalStorageService storageService;
    private final IssueMediaRepository mediaRepository;
    private final IssueRepository issueRepository;
    private final IssueTimelineRepository timelineRepository;
    private final UserRepository userRepository;
    private final LiveEventService liveEventService;

    @Transactional
    public IssueMediaResponse uploadMedia(Long issueId, MultipartFile file, String mediaType, String userEmail) {
        Issue issue = issueRepository.findById(issueId)
            .orElseThrow(() -> new ResourceNotFoundException("Issue not found"));
        User uploader = userRepository.findByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String normalizedType = (mediaType == null || mediaType.isBlank())
            ? "BEFORE_PHOTO"
            : mediaType.trim().toUpperCase();

        LocalStorageService.StoredFile stored = storageService.saveFile(file);

        // AI suspicious evidence check: exact duplicate image hash already used on a different issue
        if (mediaRepository.existsByFileHashAndIssueIdNot(stored.fileHash(), issueId)) {
            issue.setAiSuspiciousFlag(true);
            issue.setAiSuspiciousReason("Uploaded image matches an existing evidence file on a different issue (duplicate SHA-256 hash). Requires manual verifier review.");
            issueRepository.save(issue);
        }

        IssueMedia media = IssueMedia.builder()
            .issue(issue)
            .fileUrl(stored.fileUrl())
            .mediaType(normalizedType)
            .originalFileName(stored.sanitizedOriginalName())
            .contentType(stored.contentType())
            .fileSize(stored.size())
            .fileHash(stored.fileHash())
            .uploadedBy(uploader)
            .build();
        mediaRepository.save(media);

        timelineRepository.save(IssueTimeline.builder()
            .issue(issue)
            .previousStatus(issue.getStatus())
            .status(issue.getStatus())
            .actionType("MEDIA_UPLOADED")
            .notes("Uploaded " + normalizedType.replace('_', ' ').toLowerCase() + " evidence: " + stored.sanitizedOriginalName())
            .actionBy(uploader)
            .build());

        liveEventService.broadcast(
            "MEDIA_UPLOADED",
            "New " + normalizedType.replace('_', ' ').toLowerCase() + " added to " + (issue.getIssueCode() != null ? issue.getIssueCode() : "#" + issue.getId()),
            issue.getId(),
            issue.getIssueCode(),
            issue.getLocation().getId(),
            issue.getStatus().name(),
            uploader.getFullName()
        );

        return new IssueMediaResponse(
            media.getId(),
            media.getFileUrl(),
            media.getMediaType(),
            media.getOriginalFileName(),
            media.getFileSize(),
            uploader.getFullName(),
            media.getUploadedAt()
        );
    }

    public List<IssueMediaResponse> getIssueMedia(Long issueId) {
        return mediaRepository.findByIssueIdOrderByUploadedAtDesc(issueId).stream()
            .map(m -> new IssueMediaResponse(
                m.getId(),
                m.getFileUrl(),
                m.getMediaType(),
                m.getOriginalFileName(),
                m.getFileSize(),
                m.getUploadedBy() != null ? m.getUploadedBy().getFullName() : "Citizen",
                m.getUploadedAt()
            ))
            .toList();
    }
}
