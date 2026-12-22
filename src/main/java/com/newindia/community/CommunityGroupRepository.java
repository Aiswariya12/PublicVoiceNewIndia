package com.newindia.community;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommunityGroupRepository extends JpaRepository<CommunityGroup, Long> {
    Optional<CommunityGroup> findByNameIgnoreCase(String name);
    List<CommunityGroup> findByLocationId(Long locationId);
}
