package com.newindia.location;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "locations")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Location {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String district;

    private String state;

    private String block;

    private String locationType; // VILLAGE, TOWN, CITY, WARD

    @Column(name = "pin_code")
    private String pinCode;

    @Column(name = "lgd_code", unique = true)
    private String lgdCode;

    private Double latitude;

    private Double longitude;

    private String administrationLabel;

    private String tenurePeriod;

    @Builder.Default
    private Boolean recordsVerified = false;
}
