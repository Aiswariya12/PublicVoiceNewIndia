package com.newindia.issue;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface IssueSupportRepository extends JpaRepository<IssueSupport, Long> {
    Optional<IssueSupport> findByIssueIdAndUserId(Long issueId, Long userId);
    boolean existsByIssueIdAndUserId(Long issueId, Long userId);
    long countByIssueId(Long issueId);

    @Query("SELECT s.issue.id FROM IssueSupport s WHERE s.user.id = :userId")
    List<Long> findIssueIdsByUserId(@Param("userId") Long userId);
}
