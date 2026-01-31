package com.openuni.connect.service;

import com.openuni.connect.dto.GradeRequest;
import com.openuni.connect.dto.SubmitRequest;
import com.openuni.connect.entity.Assignment;
import com.openuni.connect.entity.Submission;
import com.openuni.connect.repository.AssignmentRepository;
import com.openuni.connect.repository.SubmissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;

    public SubmissionService(SubmissionRepository submissionRepository,
                             AssignmentRepository assignmentRepository) {
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
    }

    // ✅ STUDENT: submit or resubmit (updates existing)
    @Transactional
    public Submission submit(String studentEmail, SubmitRequest request) {

        if (request == null || request.getAssignmentId() == null) {
            throw new IllegalArgumentException("assignmentId is required");
        }

        Assignment assignment = assignmentRepository.findById(request.getAssignmentId())
                .orElseThrow(() -> new RuntimeException("Assignment not found: " + request.getAssignmentId()));

        Optional<Submission> existingOpt =
                submissionRepository.findByAssignmentIdAndStudentEmail(request.getAssignmentId(), studentEmail);

        Submission submission = existingOpt.orElseGet(() -> {
            Submission s = new Submission();
            s.setAssignment(assignment);
            s.setStudentEmail(studentEmail);
            return s;
        });

        // Always reattach assignment (safe even on updates)
        submission.setAssignment(assignment);
        submission.setStudentEmail(studentEmail);

        // Keep strings clean
        submission.setContent(clean(request.getContent()));
        submission.setAttachmentUrl(clean(request.getAttachmentUrl()));

        submission.setSubmittedAt(LocalDateTime.now());

        // ✅ If resubmitting: reset grade info (recommended)
        submission.setScore(null);
        submission.setFeedback(null);
        submission.setGradedAt(null);

        return submissionRepository.save(submission);
    }

    // ✅ STUDENT: get my submission for an assignment
    public Submission mySubmission(String studentEmail, Long assignmentId) {
        if (assignmentId == null) return null;
        return submissionRepository.findByAssignmentIdAndStudentEmail(assignmentId, studentEmail)
                .orElse(null);
    }

    // ✅ ADMIN: list all submissions for an assignment
    public List<Submission> listByAssignment(Long assignmentId) {
        if (assignmentId == null) return List.of();
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    // ✅ ADMIN: grade a submission
    @Transactional
    public Submission grade(Long submissionId, GradeRequest request) {

        if (submissionId == null) {
            throw new IllegalArgumentException("submissionId is required");
        }
        if (request == null || request.getScore() == null) {
            throw new IllegalArgumentException("score is required");
        }

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found: " + submissionId));

        submission.setScore(request.getScore());
        submission.setFeedback(clean(request.getFeedback()));
        submission.setGradedAt(LocalDateTime.now());

        return submissionRepository.save(submission);
    }

    private String clean(String s) {
        if (s == null) return null;
        String trimmed = s.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
