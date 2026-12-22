package com.newindia.issue;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByReporterId(Long reporterId);
    List<Issue> findByLocationIdOrderByReportedAtDesc(Long locationId);
    List<Issue> findAllByOrderByReportedAtDesc();
    Optional<Issue> findByIssueCodeIgnoreCase(String issueCode);
    List<Issue> findByAssignedDepartmentId(Long departmentId);
    List<Issue> findByStatusIn(List<IssueStatus> statuses);
    List<Issue> findByLocationIdAndStatusIn(Long locationId, List<IssueStatus> statuses);
}
