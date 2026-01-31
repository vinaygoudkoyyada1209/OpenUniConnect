package com.openuni.connect.service;

import com.openuni.connect.entity.Course;
import com.openuni.connect.exception.ConflictException;
import com.openuni.connect.exception.ResourceNotFoundException;
import com.openuni.connect.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    // Public: list courses
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    // Public: course details
    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
    }

    // Admin: create course (prevent duplicate code)
    public Course createCourse(Course course) {
        if (courseRepository.existsByCode(course.getCode())) {
            throw new ConflictException("Course already exists with code: " + course.getCode());
        }
        return courseRepository.save(course);
    }

    // Admin: update course
    public Course updateCourse(Long id, Course updated) {
        Course existing = getCourseById(id);

        // If code is changed, ensure uniqueness
        if (updated.getCode() != null && !updated.getCode().equalsIgnoreCase(existing.getCode())) {
            if (courseRepository.existsByCode(updated.getCode())) {
                throw new ConflictException("Course already exists with code: " + updated.getCode());
            }
            existing.setCode(updated.getCode());
        }

        if (updated.getTitle() != null) existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());

        if (updated.getCredits() != null) {
            existing.setCredits(updated.getCredits());
        }

        return courseRepository.save(existing);
    }

    // Admin: delete course
    public void deleteCourse(Long id) {
        Course existing = getCourseById(id);
        courseRepository.delete(existing);
    }

    // Optional: search (nice for demo)
    public List<Course> searchCourses(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getAllCourses();
        }
        return courseRepository.findByTitleContainingIgnoreCaseOrCodeContainingIgnoreCase(query, query);
    }
}
