package com.newindia.department;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping
    public List<DepartmentPerformanceResponse> getAll(
        @RequestParam(value = "locationId", required = false) Long locationId
    ) {
        return departmentService.getAllWithPerformance(locationId);
    }

    @PostMapping
    public Department create(@RequestBody Department dept) {
        return departmentService.createDepartment(dept);
    }
}
