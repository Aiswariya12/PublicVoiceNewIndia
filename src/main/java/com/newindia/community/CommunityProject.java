package com.newindia.community;

import com.newindia.issue.Issue;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "community_projects")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CommunityProject {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "issue_id", nullable = false)
    private Issue issue;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private CommunityGroup group;

    @Builder.Default
    private String status = "ADOPTED"; // ADOPTED, IN_PROGRESS, SUBMITTED_FOR_VERIFICATION, VERIFIED_COMPLETE

    @Builder.Default
    private Integer volunteerCount = 1;

    @Column(length = 1000)
    private String progressNotes;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (startedAt == null) startedAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
        if (status == null) status = "ADOPTED";
        if (volunteerCount == null) volunteerCount = 1;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
