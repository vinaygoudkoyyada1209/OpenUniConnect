package com.openuni.connect.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.openuni.connect.entity.Course;
import com.openuni.connect.entity.Enrollment;
import com.openuni.connect.entity.Student;
import com.openuni.connect.exception.ConflictException;
import com.openuni.connect.exception.ResourceNotFoundException;
import com.openuni.connect.repository.CourseRepository;
import com.openuni.connect.repository.EnrollmentRepository;
import com.openuni.connect.repository.StudentRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EmailService emailService;

    public EnrollmentService(
            EnrollmentRepository enrollmentRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            EmailService emailService) {

        this.enrollmentRepository = enrollmentRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.emailService = emailService;
    }

    // Core enroll (used by both admin-style and logged-in student style)
    public Enrollment enrollStudentToCourse(Long studentId, Long courseId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        boolean alreadyEnrolled = enrollmentRepository.existsByStudent_IdAndCourse_Id(studentId, courseId);
        if (alreadyEnrolled) {
            throw new ConflictException("Student already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);

        Enrollment saved = enrollmentRepository.save(enrollment);

        // Do not fail enrollment if email fails (demo-stable)
        try {
            emailService.sendEnrollmentConfirmation(
                    student.getEmail(),
                    student.getName(),
                    course.getCode(),
                    course.getTitle()
            );
        } catch (Exception ex) {
            System.out.println("Email failed for enrollment " + saved.getId() + ": " + ex.getMessage());
        }

        return saved;
    }

    // STUDENT: enroll logged-in student
    public Enrollment enrollLoggedInStudentToCourse(String email, Long courseId) {
        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for email: " + email));

        return enrollStudentToCourse(student.getId(), courseId);
    }

    // ADMIN: view all enrollments
    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }

    // STUDENT: view my enrollments
    public List<Enrollment> getMyEnrollments(String email) {
        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for email: " + email));

        return enrollmentRepository.findByStudent_Id(student.getId());
    }

    // STUDENT: drop an enrollment (ownership check)
    public void dropEnrollment(Long enrollmentId, String email) {

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for email: " + email));

        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found: " + enrollmentId));

        if (!enrollment.getStudent().getId().equals(student.getId())) {
            // prevent dropping someone else's enrollment
            throw new ConflictException("You are not allowed to drop this enrollment");
        }

        enrollmentRepository.delete(enrollment);
    }

    // Optional helpers (keep if you want for course listing)
    public List<Course> getCoursesForStudent(Long studentId) {

        studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        return enrollmentRepository.findByStudent_Id(studentId)
                .stream()
                .map(Enrollment::getCourse)
                .collect(Collectors.toList());
    }

    public List<Course> getCoursesForLoggedInStudent(String email) {
        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for email: " + email));

        return getCoursesForStudent(student.getId());
    }


    // Optional: drop by studentId + courseId (admin/tooling)
    public void dropCourse(Long studentId, Long courseId) {

        studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        Enrollment enrollment = enrollmentRepository
                .findByStudent_IdAndCourse_Id(studentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Enrollment not found for student " + studentId + " and course " + courseId
                ));

        enrollmentRepository.delete(enrollment);
    }
}
