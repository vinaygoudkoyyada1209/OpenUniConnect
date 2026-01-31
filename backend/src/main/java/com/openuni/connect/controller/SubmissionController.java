package com.openuni.connect.controller;

import com.openuni.connect.dto.GradeRequest;
import com.openuni.connect.dto.SubmitRequest;
import com.openuni.connect.entity.Submission;
import com.openuni.connect.service.SubmissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/submissions")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    // ✅ STUDENT submits assignment
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Submission submit(@Valid @RequestBody SubmitRequest request,
                             Authentication authentication) {

        String studentEmail = authentication.getName();
        return submissionService.submit(studentEmail, request);
    }

    // ✅ STUDENT views own submission
    @GetMapping("/me/assignment/{assignmentId}")
    public Submission mySubmission(@PathVariable Long assignmentId,
                                   Authentication authentication) {

        String studentEmail = authentication.getName();
        return submissionService.mySubmission(studentEmail, assignmentId);
    }

    // ✅ ADMIN views all submissions for assignment
    @GetMapping("/assignment/{assignmentId}")
    public List<Submission> listByAssignment(@PathVariable Long assignmentId) {
        return submissionService.listByAssignment(assignmentId);
    }

    // ✅ ADMIN grades submission
    @PutMapping("/{submissionId}/grade")
    public Submission grade(@PathVariable Long submissionId,
                            @Valid @RequestBody GradeRequest request) {

        return submissionService.grade(submissionId, request);
    }
}
