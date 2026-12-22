package com.newindia.location;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LocationRepository extends JpaRepository<Location, Long> {
    List<Location> findByNameContainingIgnoreCaseOrPinCode(String name, String pinCode);

    Optional<Location> findByLgdCode(String lgdCode);

    Optional<Location> findByNameIgnoreCase(String name);

    @Query("""
        SELECT l FROM Location l
        WHERE LOWER(l.name) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(l.district, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(l.state, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(l.block, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(l.pinCode, '')) LIKE LOWER(CONCAT('%', :q, '%'))
           OR LOWER(COALESCE(l.lgdCode, '')) LIKE LOWER(CONCAT('%', :q, '%'))
        ORDER BY l.name ASC
    """)
    List<Location> searchAllFields(@Param("q") String query);
}
