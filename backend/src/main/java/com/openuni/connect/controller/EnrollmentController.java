package com.openuni.connect.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.openuni.connect.dto.EnrollMeRequest;
import com.openuni.connect.entity.Enrollment;
import com.openuni.connect.service.EnrollmentService;
import org.springframework.web.bind.annotation.CrossOrigin;


import jakarta.validation.Valid;




@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    // STUDENT: enroll logged-in student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enrollMe(@Valid @RequestBody EnrollMeRequest request,
                               Authentication authentication) {
        String email = authentication.getName();
        return enrollmentService.enrollLoggedInStudentToCourse(email, request.getCourseId());
    }

    // STUDENT: view my enrollments
    @GetMapping("/my")
    public List<Enrollment> myEnrollments(Authentication authentication) {
        String email = authentication.getName();
        return enrollmentService.getMyEnrollments(email);
    }

    // STUDENT: drop enrollment
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void drop(@PathVariable Long id, Authentication authentication) {
        String email = authentication.getName();
        enrollmentService.dropEnrollment(id, email);
    }

    // ADMIN: view all enrollments
    @GetMapping
    public List<Enrollment> getAllEnrollments() {
        return enrollmentService.getAllEnrollments();
    }
}
