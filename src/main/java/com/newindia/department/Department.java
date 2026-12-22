package com.newindia.department;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "departments")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(unique = true)
    private String code;

    private String description;

    private String nodalOfficer;

    private String contactEmail;

    private String contactPhone;

    @Builder.Default
    private Integer slaHours = 72;
}
