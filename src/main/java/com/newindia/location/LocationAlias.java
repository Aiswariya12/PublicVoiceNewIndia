package com.newindia.location;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "location_aliases")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LocationAlias {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "alias_name", nullable = false, unique = true)
    private String aliasName;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id", nullable = false)
    private Location location;
}
