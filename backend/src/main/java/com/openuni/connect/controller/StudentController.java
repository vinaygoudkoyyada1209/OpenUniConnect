package com.openuni.connect.controller;

import java.util.List;
import org.springframework.security.core.Authentication;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import com.openuni.connect.entity.Student;
import com.openuni.connect.service.StudentService;
import com.openuni.connect.service.EnrollmentService;
import com.openuni.connect.entity.Course;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;




@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService studentService;
    private final EnrollmentService enrollmentService;


    public StudentController(StudentService studentService, EnrollmentService enrollmentService) {
        this.studentService = studentService;
        this.enrollmentService = enrollmentService;
    }


    @PostMapping
    public Student registerStudent(@Valid @RequestBody Student student) {
        return studentService.register(student);
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAll();
    }

    @GetMapping("/me")
    public Student getMyProfile(Authentication authentication) {
        String loggedInUsername = authentication.getName(); // email / username
        return studentService.getStudentByEmail(loggedInUsername);
    }
  
    @GetMapping("/me/courses")
    public List<Course> getMyCourses(Authentication authentication) {
        String email = authentication.getName(); // logged-in username/email

        // Find the student record for this logged-in user
        Student student = studentService.getStudentByEmail(email);

        // Use the real studentId from DB (safe)
        return enrollmentService.getCoursesForStudent(student.getId());
    }
    @DeleteMapping("/me/courses/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void dropMyCourse(@PathVariable Long courseId, Authentication authentication) {
        String email = authentication.getName();

        Student student = studentService.getStudentByEmail(email);

        enrollmentService.dropCourse(student.getId(), courseId);
    }



}