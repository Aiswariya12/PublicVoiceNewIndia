package com.newindia.issue;

import com.newindia.department.Department;
import com.newindia.location.Location;
import com.newindia.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "issues")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Issue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "issue_code", unique = true)
    private String issueCode;

    @Column(nullable = false)
    private String title;

    @Column(length = 1500)
    private String description;

    @Enumerated(EnumType.STRING)
    private IssueCategory category;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private IssueStatus status = IssueStatus.PENDING;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ResolutionSource resolutionSource = ResolutionSource.PENDING;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private IssuePriority priority = IssuePriority.MEDIUM;

    @ManyToOne
    @JoinColumn(name = "location_id", nullable = false)
    private Location location;

    private Double latitude;
    private Double longitude;

    @ManyToOne
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department assignedDepartment;

    @ManyToOne
    @JoinColumn(name = "verified_by_id")
    private User verifiedBy;

    private LocalDateTime verifiedAt;

    @ManyToOne
    @JoinColumn(name = "resolved_by_id")
    private User resolvedBy;

    @Column(length = 1000)
    private String resolutionNotes;

    @Builder.Default
    private Integer supportCount = 0;

    private String aiCategorySuggestion;

    @Column(length = 500)
    private String aiDuplicateWarning;

    @Builder.Default
    private Boolean aiSuspiciousFlag = false;

    @Column(length = 500)
    private String aiSuspiciousReason;

    private Long adoptedByGroupId;
    private String adoptedByGroupName;

    private String administrationLabel;
    private String tenurePeriod;

    @Builder.Default
    private Boolean evidenceRecordVerified = false;

    private LocalDateTime reportedAt;
    private LocalDateTime resolvedAt;

    @PrePersist
    protected void onCreate() {
        if (reportedAt == null) reportedAt = LocalDateTime.now();
        if (status == null) status = IssueStatus.PENDING;
        if (resolutionSource == null) resolutionSource = ResolutionSource.PENDING;
        if (priority == null) priority = IssuePriority.MEDIUM;
        if (supportCount == null) supportCount = 0;
        if (aiSuspiciousFlag == null) aiSuspiciousFlag = false;
        if (evidenceRecordVerified == null) evidenceRecordVerified = false;
    }
}
