package com.openuni.connect.controller;

import com.openuni.connect.dto.AssignmentRequest;
import com.openuni.connect.entity.Assignment;
import com.openuni.connect.service.AssignmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    // ✅ GET: All assignments for a course (Student/Admin)
    @GetMapping("/course/{courseId}")
    public List<Assignment> getAssignmentsForCourse(@PathVariable Long courseId) {
        return assignmentService.getAssignmentsForCourse(courseId);
    }

    // ✅ POST: Create assignment for a course (Admin)
    @PostMapping("/course/{courseId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Assignment createAssignment(
            @PathVariable Long courseId,
            @Valid @RequestBody AssignmentRequest req
    ) {
        return assignmentService.createAssignment(courseId, req);
    }

    // ✅ GET: Single assignment by ID (Student/Admin)
    @GetMapping("/{assignmentId}")
    public Assignment getAssignmentById(@PathVariable Long assignmentId) {
        return assignmentService.getAssignment(assignmentId);
    }
}
