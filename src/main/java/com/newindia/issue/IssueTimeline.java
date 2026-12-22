package com.newindia.issue;

import com.newindia.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "issue_timeline")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class IssueTimeline {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "issue_id", nullable = false)
    private Issue issue;

    @Enumerated(EnumType.STRING)
    private IssueStatus previousStatus;

    @Enumerated(EnumType.STRING)
    private IssueStatus status;

    private String actionType; // REPORTED, VERIFIED, STATUS_CHANGED, RESOLVED, COMMUNITY_ADOPTED, MEDIA_UPLOADED, COMMENT_ADDED, REJECTED

    @Column(length = 1000)
    private String notes;

    @ManyToOne
    @JoinColumn(name = "action_by")
    private User actionBy;

    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        if (timestamp == null) timestamp = LocalDateTime.now();
    }
}
