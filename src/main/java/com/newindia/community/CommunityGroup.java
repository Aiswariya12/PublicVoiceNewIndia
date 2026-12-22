package com.newindia.community;

import com.newindia.location.Location;
import com.newindia.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "community_groups")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CommunityGroup {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String registrationNumber;

    @Column(length = 1000)
    private String description;

    @ManyToOne
    @JoinColumn(name = "location_id")
    private Location location;

    @ManyToOne
    @JoinColumn(name = "leader_id")
    private User leader;

    @Builder.Default
    private Integer activeVolunteers = 1;

    private String contactEmail;

    @Builder.Default
    private Boolean verified = false;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (activeVolunteers == null) activeVolunteers = 1;
        if (verified == null) verified = false;
    }
}
