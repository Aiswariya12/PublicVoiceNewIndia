package com.newindia.community;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommunityRepository extends JpaRepository<CommunityProject, Long> {
    List<CommunityProject> findByGroupIdOrderByStartedAtDesc(Long groupId);
    Optional<CommunityProject> findByIssueId(Long issueId);
    List<CommunityProject> findAllByOrderByUpdatedAtDesc();
    long countByGroupIdAndStatus(Long groupId, String status);
}
