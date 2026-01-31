package com.openuni.connect.repository;

import com.openuni.connect.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    // Prevent duplicate course codes
    boolean existsByCode(String code);

    // Search by title or code (case-insensitive)
    List<Course> findByTitleContainingIgnoreCaseOrCodeContainingIgnoreCase(String title, String code);
}
