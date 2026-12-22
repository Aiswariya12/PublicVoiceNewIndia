package com.newindia.department;

import com.newindia.issue.Issue;
import com.newindia.issue.IssueRepository;
import com.newindia.issue.IssueStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final IssueRepository issueRepository;

    public List<DepartmentPerformanceResponse> getAllWithPerformance(Long locationId) {
        List<Issue> allIssues = locationId != null
            ? issueRepository.findByLocationIdOrderByReportedAtDesc(locationId)
            : issueRepository.findAll();

        return departmentRepository.findAll().stream()
            .map(dept -> {
                List<Issue> deptIssues = allIssues.stream()
                    .filter(i -> i.getAssignedDepartment() != null && i.getAssignedDepartment().getId().equals(dept.getId()))
                    .toList();
                long total = deptIssues.size();
                long resolved = deptIssues.stream().filter(i -> i.getStatus() == IssueStatus.RESOLVED).count();
                long inProgress = deptIssues.stream().filter(i -> i.getStatus() == IssueStatus.IN_PROGRESS).count();
                long pending = deptIssues.stream().filter(i -> i.getStatus() == IssueStatus.PENDING || i.getStatus() == IssueStatus.VERIFIED).count();
                int rate = total == 0 ? 0 : (int) Math.round((resolved * 100.0) / total);

                double avgDays = deptIssues.stream()
                    .filter(i -> i.getStatus() == IssueStatus.RESOLVED && i.getReportedAt() != null && i.getResolvedAt() != null)
                    .mapToDouble(i -> Math.max(0.1, Duration.between(i.getReportedAt(), i.getResolvedAt()).toHours() / 24.0))
                    .average()
                    .orElse(0.0);

                return new DepartmentPerformanceResponse(
                    dept.getId(),
                    dept.getName(),
                    dept.getCode(),
                    dept.getDescription(),
                    dept.getNodalOfficer(),
                    dept.getContactEmail(),
                    dept.getContactPhone(),
                    dept.getSlaHours(),
                    total,
                    resolved,
                    inProgress,
                    pending,
                    rate,
                    Math.round(avgDays * 10.0) / 10.0
                );
            })
            .sorted((a, b) -> Long.compare(b.resolved(), a.resolved()))
            .toList();
    }

    public Department createDepartment(Department dept) {
        return departmentRepository.save(dept);
    }
}
