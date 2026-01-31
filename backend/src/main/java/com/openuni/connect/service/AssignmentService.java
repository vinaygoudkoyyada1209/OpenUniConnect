package com.openuni.connect.service;

import com.openuni.connect.dto.AssignmentRequest;
import com.openuni.connect.entity.Assignment;
import com.openuni.connect.entity.Course;
import com.openuni.connect.exception.ResourceNotFoundException;
import com.openuni.connect.repository.AssignmentRepository;
import com.openuni.connect.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final CourseRepository courseRepository;

    public AssignmentService(AssignmentRepository assignmentRepository,
                             CourseRepository courseRepository) {
        this.assignmentRepository = assignmentRepository;
        this.courseRepository = courseRepository;
    }

    public Assignment createAssignment(Long courseId, AssignmentRequest req) {

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Course not found: " + courseId));

        Assignment assignment = new Assignment();
        assignment.setCourse(course);
        assignment.setTitle(req.getTitle());
        assignment.setDescription(req.getDescription());
        assignment.setTotalPoints(req.getTotalPoints());

        // ✅ Correct dueDate mapping
        assignment.setDueDate(req.getDueDate());

        return assignmentRepository.save(assignment);
    }

    public List<Assignment> getAssignmentsForCourse(Long courseId) {
        return assignmentRepository.findByCourseId(courseId);
    }

    public Assignment getAssignment(Long assignmentId) {
        return assignmentRepository.findById(assignmentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Assignment not found: " + assignmentId));
    }
}
