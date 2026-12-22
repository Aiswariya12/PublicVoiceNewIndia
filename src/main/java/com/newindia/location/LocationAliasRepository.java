package com.newindia.location;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LocationAliasRepository extends JpaRepository<LocationAlias, Long> {
    List<LocationAlias> findByAliasNameContainingIgnoreCase(String aliasName);
    Optional<LocationAlias> findByAliasNameIgnoreCase(String aliasName);
    List<LocationAlias> findByLocationId(Long locationId);
}
