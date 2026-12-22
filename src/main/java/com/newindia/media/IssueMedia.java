package com.newindia.media;

import com.newindia.issue.Issue;
import com.newindia.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "issue_media")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class IssueMedia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "issue_id", nullable = false)
    private Issue issue;

    @Column(nullable = false)
    private String fileUrl;

    @Column(nullable = false)
    private String mediaType; // BEFORE_PHOTO, AFTER_RESOLUTION, COMMUNITY_PROGRESS

    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private String fileHash; // SHA-256 for suspicious duplicate-evidence flagging

    @ManyToOne
    @JoinColumn(name = "uploaded_by_id")
    private User uploadedBy;

    private LocalDateTime uploadedAt;

    @PrePersist
    protected void onCreate() {
        if (uploadedAt == null) uploadedAt = LocalDateTime.now();
    }
}
